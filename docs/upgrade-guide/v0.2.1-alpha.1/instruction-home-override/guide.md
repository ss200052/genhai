---
kind: upgrade-guide
description: "The `agent-instructions` row no longer accepts `genhaiHome`; instruction loading always resolves the harness home from `$GENHAI_HOME` or `~/.genhai`."
---

# Instruction loading resolves one harness home

English | [中文](guide.zh.md)

## Change

`@ss200052/genhai-agent-instructions` removed its `genhaiHome` config field. The plugin resolves the harness home through `resolveGenhaiHome()` from `@ss200052/genhai-home-paths`, like every other harness consumer: the home is `$GENHAI_HOME` when it is set and non-blank, otherwise `~/.genhai`, with tilde expansion.

A `cordis.yml`, profile patch, or `--patch` overlay that still sets `genhaiHome` on the `agent-instructions` row has no effect: the row keeps the stray key and the plugin ignores it, so instruction loading follows the process home. Other providers, such as `genhai-skill-filesystem` and `genhai-shell-env`, keep their own home fields; this removal covers the instruction loader only.

## Migration

1. Delete `genhaiHome` from the `agent-instructions` row in `cordis.yml`, `$GENHAI_HOME/cordis.patch.yml`, `$GENHAI_HOME/profiles/<profile>/cordis.patch.yml`, and any `--patch` overlay.
2. Where the override pointed at a non-default home, export `GENHAI_HOME` for the process instead, so every harness consumer reads that home.
3. Confirm with `genhai --profile <profile> --dump-config` that the `agent-instructions` row lists only its remaining fields, and that a new session's first request shows `Instructions from: $GENHAI_HOME/AGENTS.md` (or `~/.genhai/AGENTS.md`) when that file exists.
