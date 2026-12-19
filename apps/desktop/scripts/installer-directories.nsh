!include "LogicLib.nsh"

Var genhaiFinalDirectory
Var genhaiNewDirectory
Var genhaiOldDirectory
Var genhaiOldMoved
Var genhaiNewMoved
Var genhaiDirectoryError
Var genhaiDirectorySource
Var genhaiDirectoryDestination
Var genhaiRestoreError
Var genhaiDirectoryLogDirectory
Var genhaiRecoveryStopped

; MoveFileEx preserves the destination and exposes the Windows error before rollback changes it.
; Open files inside a directory can make its rename return access denied (5).
!macro genhaiDirectoryOperation SOURCE DESTINATION RESULT PHASE
  Push $0
  Push $1
  Push $2
  StrCpy $0 0
  ${Do}
    ${If} "${DESTINATION}" == ""
      System::Call 'kernel32::RemoveDirectoryW(w "${SOURCE}") i.r1 ?e'
    ${Else}
      System::Call 'kernel32::MoveFileExW(w "${SOURCE}", w "${DESTINATION}", i 0) i.r1 ?e'
    ${EndIf}
    Pop ${RESULT}
    ${If} "${DESTINATION}" == ""
      ${If} ${RESULT} == 2
      ${OrIf} ${RESULT} == 3
        StrCpy $1 1
      ${EndIf}
    ${EndIf}
    ${If} $1 != 0
      StrCpy ${RESULT} 0
      ${ExitDo}
    ${EndIf}
    ClearErrors
    FileOpen $2 "$PLUGINSDIR\directory-operations.log" a
    ${IfNot} ${Errors}
      FileSeek $2 0 END
      FileWrite $2 "${PHASE}: Windows error: ${RESULT}$\r$\n"
      FileClose $2
    ${EndIf}
    ${If} ${RESULT} != 5
    ${AndIf} ${RESULT} != 32
    ${AndIf} ${RESULT} != 33
      ${ExitDo}
    ${EndIf}
    IntOp $0 $0 + 1
    ${If} $0 >= 10
      ${ExitDo}
    ${EndIf}
    IntOp $1 $0 * 250
    Sleep $1
  ${Loop}
  Pop $2
  Pop $1
  Pop $0
!macroend

!macro genhaiReportDirectoryFailure
  ${If} $genhaiRestoreError != 0
    StrCpy $genhaiRecoveryStopped "1"
  ${EndIf}
  !ifmacrodef customInstallerDirectoryFailed
    !insertmacro customInstallerDirectoryFailed
  !else
    DetailPrint "Directory operation failed ($genhaiDirectoryError): $genhaiDirectorySource -> $genhaiDirectoryDestination; restore error: $genhaiRestoreError"
  !endif
!macroend

!macro genhaiExtractPayload FILE
  !ifmacrodef customInstallerExtract
    !insertmacro customInstallerExtract "${FILE}"
  !else
    nsExec::ExecToStack '"$PLUGINSDIR\genhai-7za.exe" x -y -bd -bb0 "-o$INSTDIR" "${FILE}"'
    Pop $R0
    Pop $R1
  !endif
  ${If} $R0 != 0
    DetailPrint $R1
    Call genhaiRollbackDirectories
    !ifmacrodef customInstallerExtractFailed
      !insertmacro customInstallerExtractFailed "${FILE}"
    !else
      MessageBox MB_OK|MB_ICONEXCLAMATION "$(decompressionFailed)" /SD IDOK
    !endif
    SetErrorLevel 2
    Quit
  ${EndIf}
!macroend

!macro genhaiStageApplication
  !ifdef GENHAI_INSTALLER_LOG_DIR
    ; electron-builder defines the cache name after including our function bodies, before this section expands.
    StrCpy $genhaiDirectoryLogDirectory "${GENHAI_INSTALLER_LOG_DIR}"
  !endif
  StrCpy $genhaiFinalDirectory $INSTDIR
  System::Call 'ole32::CoCreateGuid(g .r0) i .r1'
  ${If} $1 != 0
    SetErrorLevel 2
    Quit
  ${EndIf}
  StrCpy $genhaiNewDirectory "$INSTDIR.new-$0"
  StrCpy $genhaiOldDirectory "$INSTDIR.old-$0"
  StrCpy $genhaiOldMoved ""
  StrCpy $genhaiNewMoved ""
  StrCpy $genhaiDirectoryError 0
  StrCpy $genhaiRestoreError 0
  StrCpy $genhaiRecoveryStopped ""
  ClearErrors
  CreateDirectory $genhaiNewDirectory
  ${If} ${Errors}
    SetErrorLevel 2
    Quit
  ${EndIf}
  File /oname=$PLUGINSDIR\genhai-7za.exe "${GENHAI_SEVENZIP_PATH}"
  StrCpy $INSTDIR $genhaiNewDirectory
  SetOutPath $INSTDIR
  !insertmacro installApplicationFiles
  !ifdef GENHAI_SEVENZIP_LICENSE_DIR
    File /oname=7zip-installer-LICENSE.txt "${GENHAI_SEVENZIP_LICENSE_DIR}\LICENSE.txt"
    File /oname=7zip-installer-COPYING.txt "${GENHAI_SEVENZIP_LICENSE_DIR}\COPYING"
  !endif
  !ifdef UNINSTALLER_ICON
    File /oname=uninstallerIcon.ico "${UNINSTALLER_ICON}"
  !endif
  StrCpy $INSTDIR $genhaiFinalDirectory
  SetOutPath $PLUGINSDIR
!macroend

Function .onGUIEnd
  Call genhaiCleanupDirectories
FunctionEnd

Function genhaiCleanupDirectories
  ${If} $genhaiRecoveryStopped == "1"
    Return
  ${EndIf}
  ${If} $genhaiFinalDirectory != ""
    Call genhaiRollbackDirectories
  ${EndIf}
FunctionEnd

; Only directories created or renamed by this installer are removed during rollback.
Function genhaiRollbackDirectories
  SetOutPath $PLUGINSDIR
  ${If} $genhaiNewMoved == "1"
    RMDir /r "\\?\$genhaiFinalDirectory"
    StrCpy $genhaiNewMoved ""
  ${EndIf}
  ${If} $genhaiOldMoved == "1"
    !insertmacro genhaiDirectoryOperation "$genhaiOldDirectory" "$genhaiFinalDirectory" $genhaiRestoreError "restore"
    ${If} $genhaiRestoreError != 0
      ; Leave the complete backup in place if another process prevents restoration.
      DetailPrint $genhaiOldDirectory
      RMDir /r "\\?\$genhaiNewDirectory"
      Return
    ${EndIf}
    StrCpy $genhaiOldMoved ""
  ${EndIf}
  ${If} $genhaiNewDirectory != ""
    RMDir /r "\\?\$genhaiNewDirectory"
  ${EndIf}
  StrCpy $INSTDIR $genhaiFinalDirectory
FunctionEnd

Function genhaiPromoteDirectories
  !ifmacrodef InstallerPublishStage
    !insertmacro InstallerPublishStage 2
  !endif
  ; SetOutPath opens a directory handle; release it before either rename.
  SetOutPath $PLUGINSDIR
  ClearErrors
  ${If} ${FileExists} "$genhaiFinalDirectory\*.*"
    StrCpy $genhaiDirectorySource $genhaiFinalDirectory
    StrCpy $genhaiDirectoryDestination $genhaiOldDirectory
    !insertmacro genhaiDirectoryOperation "$genhaiDirectorySource" "$genhaiDirectoryDestination" $genhaiDirectoryError "backup"
    ${If} $genhaiDirectoryError != 0
      Call genhaiRollbackDirectories
      !insertmacro genhaiReportDirectoryFailure
      SetErrors
      Return
    ${EndIf}
    StrCpy $genhaiOldMoved "1"
  ${Else}
    ; NSIS can create the destination before the install section starts.
    StrCpy $genhaiDirectorySource $genhaiFinalDirectory
    StrCpy $genhaiDirectoryDestination ""
    !insertmacro genhaiDirectoryOperation "$genhaiDirectorySource" "" $genhaiDirectoryError "remove-empty"
    ${If} $genhaiDirectoryError != 0
      Call genhaiRollbackDirectories
      !insertmacro genhaiReportDirectoryFailure
      SetErrors
      Return
    ${EndIf}
  ${EndIf}
  ClearErrors
  StrCpy $genhaiDirectorySource $genhaiNewDirectory
  StrCpy $genhaiDirectoryDestination $genhaiFinalDirectory
  !insertmacro genhaiDirectoryOperation "$genhaiDirectorySource" "$genhaiDirectoryDestination" $genhaiDirectoryError "promote"
  ${If} $genhaiDirectoryError != 0
    Call genhaiRollbackDirectories
    !insertmacro genhaiReportDirectoryFailure
    SetErrors
    Return
  ${EndIf}
  StrCpy $genhaiNewMoved "1"
  SetOutPath $genhaiFinalDirectory
  !ifmacrodef InstallerPublishStage
    !insertmacro InstallerPublishStage 3
  !endif
  ClearErrors
FunctionEnd

!macro genhaiFinishDirectories
  StrCpy $genhaiNewMoved ""
  ${If} $genhaiOldMoved == "1"
    RMDir /r "\\?\$genhaiOldDirectory"
    StrCpy $genhaiOldMoved ""
  ${EndIf}
!macroend
