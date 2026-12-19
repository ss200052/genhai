---
kind: upgrade-guide
description: "The bundle lists and profile templates move from @ss200052/genhai-app-boot to @ss200052/genhai-official-bundles."
---

# Import bundle lists from `@ss200052/genhai-official-bundles`

English | [中文](guide.zh.md)

## Change

`@ss200052/genhai-app-boot` no longer exports `PROFILE_TEMPLATES`, `ProfileTemplate`, `DEFAULT_PROFILE_BUNDLES`, `OPTIONAL_BUNDLES`, `ON_DEMAND_BUNDLES`, `OFFICIAL_ON_DEMAND_CATALOG`, or `OfficialBundleCatalogEntry`. The new published package `@ss200052/genhai-official-bundles` exports them with unchanged values and types. Code that imports any of these names from `@ss200052/genhai-app-boot` fails to compile or load. The `genhai` launcher, profiles, and bundle selection behave as before.

## Migration

1. Add `@ss200052/genhai-official-bundles` to the `dependencies` of each package that imports one of these names.
2. Change those imports from `@ss200052/genhai-app-boot` to `@ss200052/genhai-official-bundles`, for example `import { PROFILE_TEMPLATES } from '@ss200052/genhai-official-bundles'`. Keep importing every other name, such as `initProfile` or `loadProfile`, from `@ss200052/genhai-app-boot`.
3. Run your type check or build; it succeeds when no import of a moved name from `@ss200052/genhai-app-boot` remains. See the [package README](../../../../packages/util/official-bundles/README.md) for each list.
