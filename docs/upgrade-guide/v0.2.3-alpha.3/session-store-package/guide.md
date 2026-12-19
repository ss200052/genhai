---
kind: upgrade-guide
description: "`@ss200052/genhai-session` is no longer a plugin: compositions mount `@ss200052/genhai-session-store`, which also exports the `Session` and `SessionStore` classes and the other names that moved with them."
---

# Mount `@ss200052/genhai-session-store` to provide `ctx.sessions`

English | [中文](guide.zh.md)

## Change

`@ss200052/genhai-session` was both the plugin that provides `ctx.sessions` and the library that other packages import. It is now two packages:

- `@ss200052/genhai-session` is a library with two entries, the root and `/types`. It keeps every export that the table below does not move, and it declares `Session` and `SessionStore` as interfaces. It has no default export and no `apply` function.
- `@ss200052/genhai-session-store` is the plugin that provides `ctx.sessions`. It default-exports the `SessionStore` service class and exports the `Session` class and the other names that the table below moves to it.

A composition row that names `@ss200052/genhai-session` does not start: the Loader logs `invalid plugin, expect function or object with an "apply" method, received object`, and plugins that inject `sessions` do not start. The shipped bundles name the new package in the row with id `session`, so a profile needs a change only when its own `cordis.yml`, patch, or overlay names the old package.

The type checker rejects imports of the moved names and value uses of `Session` and `SessionStore` from `@ss200052/genhai-session`. At load, a value import of a moved name fails with `does not provide an export named`, and an import from the removed `/surface`, `/fork`, or `/locale/*.json` entries fails with `ERR_PACKAGE_PATH_NOT_EXPORTED`.

Persisted Session data does not change.

## Migration

1. In each `cordis.yml`, patch, or overlay that names `@ss200052/genhai-session`, name the new package in that row and keep the row's id:

   ```yaml
   - id: session
     name: '@ss200052/genhai-session-store'
   ```

2. Move the imports in this table. Every other import from `@ss200052/genhai-session` and `@ss200052/genhai-session/types` stays.

   | Old import | New import |
   |---|---|
   | From `@ss200052/genhai-session`: the default import; `Session` or `SessionStore` used as a value; `SessionPreparation`, `SessionPreparationOptions`, `appendPluginRecord`, `pluginRecordOf`, `foldSurface`, `canonicalHeader`, `headerEquals`, `foldRequestHeader`, `validateSessionLog` | `@ss200052/genhai-session-store` |
   | `foldSurface` from `@ss200052/genhai-session/surface` | `@ss200052/genhai-session-store` |
   | `SurfaceManager` from `@ss200052/genhai-session/surface` | No export; read `session.surface`, typed `SessionSurface` |
   | Other names from `@ss200052/genhai-session/surface` | `@ss200052/genhai-session/types` or `@ss200052/genhai-session` |
   | `buildForkSeed` from `@ss200052/genhai-session/fork` | `@ss200052/genhai-session` |
   | `@ss200052/genhai-session/locale/*.json` | `@ss200052/genhai-session-store/locale/*.json` |

3. Import the class from `@ss200052/genhai-session-store` where code uses it as a value: `Session.fromData`, `instanceof`, and `ctx.plugin(SessionStore)`. Keep type annotations on the interfaces from `@ss200052/genhai-session`, which `ctx.sessions` and its methods return. `Session.fromData` returns the class, which has private members, so a value typed by the interface is not assignable to a parameter typed by the class. A file that needs both names imports one under another local name.
4. Declare `@ss200052/genhai-session-store` in each `package.json` whose code imports it or whose composition names it, in the section that declares `@ss200052/genhai-session`.
5. Run the type checker and start the composition: neither reports a missing export or an `invalid plugin` error, and plugins that inject `sessions` start.
