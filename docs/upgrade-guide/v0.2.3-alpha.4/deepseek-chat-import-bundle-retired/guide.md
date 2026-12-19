---
kind: upgrade-guide
description: "The ss200052 chat import optional bundle is removed; the Web composition mounts its row, and the import opens from Settings → General instead of the button beside New session."
---

# ss200052 chat import bundle removed

English | [中文](guide.zh.md)

## Change

In 0.2.3-alpha.4, switching on ss200052 chat import in the Plugins page appended `@ss200052/genhai-deepseek-chat-import` to `genhai.profile.bundles` in `$GENHAI_HOME/profiles/<name>/package.json`. That bundle inserted the `deepseek-chat-import` row, which added an upload button beside New session; profiles without it offered no import.

The next release removes the bundle role of the package. `@ss200052/genhai-web-app` mounts the row with the same id in every Web and Desktop profile, so the import is available by default. Its entry is the "Import ss200052 chats" row under Data management in Settings → General; the button beside New session is gone. The package no longer exports `./cordis.patch.yml`, and the Plugins page no longer lists it.

Loading a profile removes `@ss200052/genhai-deepseek-chat-import` from its `genhai.profile.bundles` and rewrites `package.json`; other manifest fields are kept. Imported Sessions, the package name, the row id, the upload route, and the row's existing `config` fields are unchanged, so an existing `config` override on `deepseek-chat-import` in `cordis.patch.yml` or a `--patch` overlay stays effective.

The import stages an archive in a file on the Host instead of holding it in memory, and accepts archives up to 5 GiB by default instead of 512 MiB. The row gains the `stagingDirectory` field, which `@ss200052/genhai-web-app` sets to `$GENHAI_HOME/cache/deepseek-chat-import`; the directory needs free space for one archive. A patch or overlay that sets `config` on the row replaces the whole config, so an existing override stages archives in `genhai-deepseek-chat-import` under the system temporary directory until it restates `stagingDirectory`. In the package's exported types, `DeepseekChatImportRequest.archive` (bytes) is now `archiveFd` (a file descriptor), and `UploadRouteHandler.import` receives that descriptor.

## Migration

1. Start `genhai` once with each affected profile to remove the retired bundle selection automatically. A profile directory that another tool writes must drop the entry from `genhai.profile.bundles` itself.
2. To keep the import off, add `- {id: deepseek-chat-import, disabled: true}` to the profile's `cordis.patch.yml`.
3. A composition that does not include `@ss200052/genhai-web-app` and relied on the bundle must insert the row itself: `- insert: [{id: deepseek-chat-import, name: '@ss200052/genhai-deepseek-chat-import'}]`. A composition that reads `@ss200052/genhai-deepseek-chat-import/cordis.patch.yml` must stop reading it.
4. To keep staged archives under `$GENHAI_HOME`, add `stagingDirectory: !!js genhaiHomePath('cache', 'deepseek-chat-import')` to an existing `config` override on `deepseek-chat-import`.
5. Confirm: `genhai.profile.bundles` no longer lists the package, the Plugins page shows no failed ss200052 chat import entry, and Settings → General shows the "Import ss200052 chats" row for the owner.
