---
description: "The managed GENHAI_* shell environment for users and maintainers choosing, configuring, or extending the environment every model shell call runs with."
kind: "package-reference"
---

# @ss200052/genhai-shell-env

English | [中文](README.zh.md)

## Summary

`genhai-shell-env` provides the trusted `GENHAI_*` environment that every model shell call — bash or pwsh — runs with: built-in facts such as `GENHAI_HOME`, `GENHAI_SHELL=1`, the agent's `GENHAI_SESSION_ID`, and the launched profile's `GENHAI_PROFILE` and `GENHAI_PROFILE_DIR`. Plugin authors can register their own facts with declared keys, collected per execution and disposed with their plugin; duplicate ownership or undeclared runtime keys fail loudly instead of silently overwriting. The registry changes nothing else the model sees — the shell tools own their own schemas and prompts. Choose it in any composition that mounts a model shell tool; configuration only picks the Harness home directory.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Further Exploration](#further-exploration)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

-----

<a id="use-this-package"></a>
## Use this package

Load this plugin in any composition that mounts a model shell tool (`genhai-tool-bash` or `genhai-tool-pwsh`): each foreground or background shell call then runs with a freshly collected managed environment instead of whatever `GENHAI_*` values the process inherited.

### What every shell call receives

Every call receives `GENHAI_HOME` (the absolute Harness home), `GENHAI_SHELL=1`, and, for agent calls, `GENHAI_SESSION_ID` (the calling session's id). Outside a single-executable application, every call also receives `GENHAI_NODE_EXECUTABLE`, the absolute path of the executable running the Harness. Under Desktop that is the Electron executable: it runs a script as Node only with `ELECTRON_RUN_AS_NODE=1`, and its Node file APIs read entries inside the `app.asar` archive that ordinary tools cannot open. When the launcher provided a profile context, every call also receives `GENHAI_PROFILE` (the profile name), `GENHAI_PROFILE_DIR` (its absolute directory; its `node_modules` holds only profile-installed packages, while the harness's own bundles resolve from the genhai installation), and `GENHAI_INSTALL_DIR` (the absolute directory of the `@ss200052/genhai` package that anchors the installation, which carries the published `docs/` and `src/`); compositions booted without a profile omit all three.

### Adding your own environment facts

Other plugins contribute facts by registering a contributor with a stable name, the complete set of `GENHAI_*` keys it may return, a description per key, and a resolver that computes values for one execution:

```ts
import type { Context } from '@ss200052/cordis'
import type {} from '@ss200052/genhai-shell-env'

export const inject = ['shellEnv']

export function apply(ctx: Context): void {
  ctx.shellEnv.register({
    name: 'deployment-region',
    variables: { GENHAI_DEPLOYMENT_REGION: { description: 'Current deployment region.' } },
    resolve: execution => execution.agent === undefined ? {} : { GENHAI_DEPLOYMENT_REGION: 'cn-north' },
  })
}
```

Contributors must declare every key they return; returning an undeclared or non-string value fails the call with `ShellEnvError` (`SHELL_ENV_CONTRIBUTION_INVALID`). Registration is disposed with the registering plugin, so hot-reloading a plugin removes its facts.

### Choosing the Harness home

The single config field picks the home directory exposed as `GENHAI_HOME`; the default resolution order is the `genhaiHome` config, then ambient `$GENHAI_HOME`, then `~/.genhai`.

| Field | Default | Meaning |
|---|---|---|
| `genhaiHome` | `$GENHAI_HOME`, then `~/.genhai` | Absolute Harness home exposed as `GENHAI_HOME` |

The generated [configuration catalog](../../../docs/config-catalog.md#ss200052genhai-shell-env) is the exhaustive source for every accepted field and its JSDoc.

### What can go wrong

Two contributors declaring the same key, or a contributor claiming a reserved built-in (`GENHAI_HOME`, `GENHAI_SHELL`, `GENHAI_SESSION_ID`, `GENHAI_PROFILE`, `GENHAI_PROFILE_DIR`, `GENHAI_INSTALL_DIR`, `GENHAI_NODE_EXECUTABLE`), fails plugin load loudly. A `GENHAI_*` key must be all-caps with underscores (for example `GENHAI_REGION`), and a missing description fails registration.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

This section explains the design decisions behind the registry and points at the code that realizes them; the observable behavior is fully covered in [Use this package](#use-this-package).

### Design philosophy

- **Trusted namespace, rebuilt per call.** The environment is a Harness-owned `GENHAI_*` namespace: the shell executor discards inherited `GENHAI_*` values and merges the registry's current snapshot for each execution, so nested harnesses and concurrent parent/child agents cannot leak stale identities, and `process.env` is never modified.
- **Declared ownership, loud conflicts.** Contributors declare their keys up front so duplicate ownership is detected before the first command; resolvers may only return declared keys.
- **Built-ins stay here.** `GENHAI_HOME`, `GENHAI_SHELL`, `GENHAI_SESSION_ID`, `GENHAI_PROFILE`, `GENHAI_PROFILE_DIR`, `GENHAI_INSTALL_DIR`, and `GENHAI_NODE_EXECUTABLE` are reserved for the registry; contributors cannot claim them.

### Source map

| File | Role |
|---|---|
| [`src/index.ts`](src/index.ts) | Plugin entry, `ShellEnvRegistry` service, and the built-in facts |
| [`src/error.ts`](src/error.ts) | `ShellEnvError` and its codes |

### Collection

`collect(execution)` starts from the built-ins, adds the session id when the execution carries an agent, then merges each registered contributor's resolved values sorted by contributor name. The result is a frozen, key-sorted snapshot passed through `ShellExecRequest.genhaiEnv`. `list()` enumerates declarations without running resolvers, so it cannot reflect execution-dependent values.

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

Read these pages when the package-level contract is not enough. They move from the shell family to the executor seam and the generated catalogs.

- [shell package map](../README.md) — the bash capability family and its roles.
- [Bash executor subsystem](../../../docs/subsystems/shell.md) — the `ctx.shell` seam the tools execute through.
- [tool-bash](../tool-bash/README.md) — the bash tool that consumes this environment.
- [tool-pwsh](../tool-pwsh/README.md) — the pwsh tool that consumes this environment.
- [home paths package](../../util/home-paths/README.md) — how `GENHAI_HOME` is resolved.
- [Generated configuration catalog](../../../docs/config-catalog.md#ss200052genhai-shell-env) — every accepted config field and its source declaration.

-----

<a id="model-experience"></a>
## Model Experience

Indirectly, through the shell tools (`genhai-tool-bash`, `genhai-tool-pwsh`), which expose this registry's managed `GENHAI_*` facts in every shell-tool call.

#### KV Cache effect

The managed environment never enters the request prefix, so it does not invalidate provider cache reuse; the shell tools' definitions and the current request envelope own any prefix change.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>


These limits define when the registry is a poor fit or needs care. They are current package constraints, not a task backlog.

- **`list()` enumerates plugin-contributed variables only** — registry-owned built-ins (`GENHAI_HOME`, `GENHAI_SHELL`, `GENHAI_SESSION_ID`, `GENHAI_PROFILE`, `GENHAI_PROFILE_DIR`, `GENHAI_INSTALL_DIR`, `GENHAI_NODE_EXECUTABLE`) are not included, so diagnostics, prompt, or UI code must not treat `list()` as an exhaustive environment catalog.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
