/**
 * Test-only client roster of the assembled viewer page.
 *
 * A served viewer page is the owner's own Web shell with the owner's client plugins; this roster is the
 * subset the viewer page specs need: the wire plugin, the Gateway, remote access, the Session/Workspace controllers,
 * Session status, the menu service, presentation plugins, and the Liveshare `./client` face, which mounts the viewer
 * surfaces when the carrier names a share. Every row is the package's own `/client` face registered as a module-table
 * factory. It must be imported only after {@link prepareViewerRemoteFaces} answered the generated
 * `/remote` faces these plugins import.
 *
 * @module @ss200052/genhai-experimental-liveshare/tests/viewer-page-roster
 */

import * as apiGateway from '@ss200052/genhai-api-gateway/client'
import * as apiRemoteAccess from '@ss200052/genhai-api-remote-access/client'
import * as apiRemotes from '@ss200052/genhai-api-remotes/client'
import * as apiSessionController from '@ss200052/genhai-api-session-controller/client'
import * as apiWorkspaceController from '@ss200052/genhai-api-workspace-controller/client'
import * as clientConnection from '@ss200052/genhai-client-connection/client'
import * as clientFileUpload from '@ss200052/genhai-client-file-upload/client'
import * as clientLocale from '@ss200052/genhai-client-locale/client'
import * as clientModules from '@ss200052/genhai-client-modules/client'
import * as clientResources from '@ss200052/genhai-client-resources/client'
import * as clientShortcuts from '@ss200052/genhai-client-shortcuts/client'
import * as uiAttachment from '@ss200052/genhai-client-ui-attachment/client'
import * as uiChat from '@ss200052/genhai-client-ui-chat/client'
import * as uiContextMenu from '@ss200052/genhai-client-ui-context-menu/client'
import * as uiConversation from '@ss200052/genhai-client-ui-conversation/client'
import * as uiDeliverables from '@ss200052/genhai-client-ui-deliverables/client'
import * as uiFileDrag from '@ss200052/genhai-client-ui-file-drag/client'
import * as uiLayout from '@ss200052/genhai-client-ui-layout/client'
import * as uiRenderer from '@ss200052/genhai-client-ui-renderer/client'
import * as uiResponsive from '@ss200052/genhai-client-ui-responsive/client'
import * as uiSession from '@ss200052/genhai-client-ui-session/client'
import * as uiSessionStatus from '@ss200052/genhai-client-ui-session-status/client'
import * as uiSettings from '@ss200052/genhai-client-ui-settings/client'
import * as uiSidebar from '@ss200052/genhai-client-ui-sidebar/client'
import * as uiSidebarRight from '@ss200052/genhai-client-ui-sidebar-right/client'
import * as uiTheme from '@ss200052/genhai-client-ui-theme/client'
import * as uiTool from '@ss200052/genhai-client-ui-tool/client'
import * as uiTrajectory from '@ss200052/genhai-client-ui-trajectory/client'
import * as uiWorkspace from '@ss200052/genhai-client-ui-workspace/client'
import * as typertRegistry from '@ss200052/genhai-typert-registry/client'
import * as liveshare from '../src/client/index.ts'

/** One module-table row: the entry id the Loader creates, and that plugin's client exports. */
export interface ViewerPageRosterRow {
  readonly id: string
  readonly exports: Readonly<Record<string, unknown>>
}

/** Entry id of the module-system bootstrap whose exports the facade hands to the module system. */
export const VIEWER_PAGE_BOOTSTRAP_ID = '@ss200052/genhai-client-modules'

/** The viewer page roster; Cordis composes these entries by service injection, so order is irrelevant. */
export const VIEWER_PAGE_ROSTER: readonly ViewerPageRosterRow[] = [
  { id: '@ss200052/genhai-typert-registry', exports: typertRegistry },
  { id: '@ss200052/genhai-experimental-liveshare', exports: liveshare },
  { id: VIEWER_PAGE_BOOTSTRAP_ID, exports: clientModules },
  { id: '@ss200052/genhai-client-connection', exports: clientConnection },
  { id: '@ss200052/genhai-api-gateway', exports: apiGateway },
  { id: '@ss200052/genhai-api-remote-access', exports: apiRemoteAccess },
  { id: '@ss200052/genhai-api-remotes', exports: apiRemotes },
  { id: '@ss200052/genhai-api-session-controller', exports: apiSessionController },
  { id: '@ss200052/genhai-api-workspace-controller', exports: apiWorkspaceController },
  { id: '@ss200052/genhai-client-file-upload', exports: clientFileUpload },
  { id: '@ss200052/genhai-client-locale', exports: clientLocale },
  { id: '@ss200052/genhai-client-resources', exports: clientResources },
  { id: '@ss200052/genhai-client-shortcuts', exports: clientShortcuts },
  { id: '@ss200052/genhai-client-ui-renderer', exports: uiRenderer },
  { id: '@ss200052/genhai-client-ui-theme', exports: uiTheme },
  { id: '@ss200052/genhai-client-ui-settings', exports: uiSettings },
  { id: '@ss200052/genhai-client-ui-layout', exports: uiLayout },
  { id: '@ss200052/genhai-client-ui-responsive', exports: uiResponsive },
  { id: '@ss200052/genhai-client-ui-session', exports: uiSession },
  { id: '@ss200052/genhai-client-ui-session-status', exports: uiSessionStatus },
  { id: '@ss200052/genhai-client-ui-sidebar', exports: uiSidebar },
  { id: '@ss200052/genhai-client-ui-conversation', exports: uiConversation },
  { id: '@ss200052/genhai-client-ui-chat', exports: uiChat },
  { id: '@ss200052/genhai-client-ui-context-menu', exports: uiContextMenu },
  { id: '@ss200052/genhai-client-ui-tool', exports: uiTool },
  { id: '@ss200052/genhai-client-ui-attachment', exports: uiAttachment },
  { id: '@ss200052/genhai-client-ui-file-drag', exports: uiFileDrag },
  { id: '@ss200052/genhai-client-ui-sidebar-right', exports: uiSidebarRight },
  { id: '@ss200052/genhai-client-ui-trajectory', exports: uiTrajectory },
  { id: '@ss200052/genhai-client-ui-deliverables', exports: uiDeliverables },
  { id: '@ss200052/genhai-client-ui-workspace', exports: uiWorkspace },
]
