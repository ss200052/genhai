---
kind: upgrade-guide
description: "Creator mode replaces its four skills with one `genhai-doc` skill, and the repository documentation skill becomes `genhai-doc-writing`."
---

# `genhai-doc` replaces the Creator mode skills

English | [中文](guide.zh.md)

## Change

Creator mode offered four skills from `@ss200052/genhai-agent-preset`: `cordis-plugin-development`, `editing-cordis-compositions`, `cordis-composition-reference`, and `agent-experience`. It now offers one skill, `genhai-doc`. Its former content is in files that `genhai-doc` reads on demand, under `skills/genhai-doc/references/` and `skills/genhai-doc/templates/` of that package. The old skill names no longer appear in the skill catalog, and loading one by name fails.

In a GENHAI source checkout, the documentation-writing skill `.agents/skills/genhai-doc` is now `.agents/skills/genhai-doc-writing`, named `genhai-doc-writing`.

This affects Creator mode users whose prompts, saved instructions, or own skills name an old skill, and compositions or scripts that read files at the old paths.

## Migration

1. Replace each old skill name in prompts, instructions, and skills with `genhai-doc`; for the source checkout documentation skill, use `genhai-doc-writing`.
2. Replace file paths under `@ss200052/genhai-agent-preset/skills/` as follows:

   | Old path | New path |
   |---|---|
   | `cordis-plugin-development/SKILL.md` | `genhai-doc/references/plugin-development.md` |
   | `cordis-plugin-development/references/<file>` | `genhai-doc/references/<file>` |
   | `cordis-plugin-development/templates/<name>/` | `genhai-doc/templates/<name>/` |
   | `editing-cordis-compositions/SKILL.md` | `genhai-doc/references/compositions.md` |
   | `cordis-composition-reference/SKILL.md` | `genhai-doc/references/composition-reference.md` |
   | `cordis-composition-reference/references/packages.md` | `genhai-doc/references/packages.md` |
   | `agent-experience/SKILL.md` | `genhai-doc/references/tool-design.md` |

3. A composition that sets `customSkillDirs` to the package's `skills` directory needs no change.
4. Rename or remove a skill named `genhai-doc` in a project's `.genhai/skills/` or `.agents/skills/`: project skills take precedence and would hide the packaged one. In a GENHAI source checkout, update the checkout to a revision that contains this change, which renames the repository skill.
5. Start a new Creator mode session with an installation or revision that contains this change, and confirm that the skill catalog lists `genhai-doc` and none of the four skills this package shipped before.
