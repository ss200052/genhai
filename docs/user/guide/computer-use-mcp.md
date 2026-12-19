# Computer use MCP

English | [中文](computer-use-mcp.zh.md)

Apps such as Claude Code, Cursor, or VS Code can use genhai's built-in Computer Use MCP server (`@ss200052/genhai-cua-mcp`). The client communicates with GENHAI over `stdio`, and when the model calls a tool, GENHAI runs the desktop action on your computer and returns the results.

If you already use computer use directly inside GENHAI, see [Computer use](./computer-use.md) instead. The third-party client examples below are provided for interoperability only and do not imply endorsement or support by ss200052.

## Table of Contents

- [Install the `genhai` command](#install-the-genhai-command)
- [Grant system permissions](#grant-system-permissions)
- [Connect your MCP client](#connect-your-mcp-client)
- [Available tools](#available-tools)
- [Environment variables](#environment-variables)
- [Further Exploration](#further-exploration)

<a id="install-the-genhai-command"></a>
## Install the `genhai` command

1. Install the GENHAI Desktop app (or install the `genhai` npm CLI).
2. If you use Desktop, open the app and select **Manage genhai Command…** from the **genhai** menu on macOS or the **Application** menu on Windows. Click **Install** and authenticate as an administrator if prompted.

   ![Manage genhai Command in the macOS genhai menu and the Windows Application menu](computer-use-install-genhai.png)

3. Open a new terminal and verify the installation:
   - **macOS** — Run `which genhai` and note the absolute path (usually `/usr/local/bin/genhai`).
   - **Windows** — Run `genhai --version` and check that it prints a version number.

<a id="grant-system-permissions"></a>
## Grant system permissions

On macOS, follow [Enable computer use](./computer-use.md#enable-computer-use) to grant Accessibility and Screen Recording permissions. If you have already done so in GENHAI, you can skip this step.

If you installed only the `genhai` npm CLI, run `genhai web` in a terminal first, follow the same steps on the page it opens, and close it afterwards. `genhai web` and the MCP server use the same helper, so you grant the permissions once.

<a id="connect-your-mcp-client"></a>
## Connect your MCP client

By default, `GENHAI_CUA_CONSENT` is `elicit`, so the client asks you to approve access to each app. For unattended runs such as `claude -p`, set `GENHAI_CUA_CONSENT` to `allow` only if you want to approve **all app access requests** automatically for that connection.

### Claude Code

**macOS** — Replace `/absolute/path/to/genhai` with the path from `which genhai`, then run:

```sh
claude mcp add-json genhai_cua '{"type":"stdio","command":"/absolute/path/to/genhai","args":["--profile","cua-mcp"],"env":{"GENHAI_CUA_CONSENT":"elicit"},"timeout":600000,"alwaysLoad":true}'
```

**Windows** — Run this command in Command Prompt (`cmd.exe`):

```bat
claude mcp add-json genhai_cua "{\"type\":\"stdio\",\"command\":\"cmd\",\"args\":[\"/c\",\"genhai\",\"--profile\",\"cua-mcp\"],\"env\":{\"GENHAI_CUA_CONSENT\":\"elicit\"},\"timeout\":600000,\"alwaysLoad\":true}"
```

By default, this applies only to the current project. Add `--scope user` after `add-json` to use it across all your projects. Run `claude mcp list` and check that `genhai_cua` is connected.

### Other MCP clients

For clients such as Cursor that use `mcpServers`, add the `genhai_cua` entry to your configuration. In [VS Code's `.vscode/mcp.json`](https://code.visualstudio.com/docs/agents/reference/mcp-configuration), use `servers` as the top-level key.

::: code-group

```json [macOS]
{
  "mcpServers": {
    "genhai_cua": {
      "type": "stdio",
      "command": "/absolute/path/to/genhai",
      "args": ["--profile", "cua-mcp"],
      "env": { "GENHAI_CUA_CONSENT": "elicit" }
    }
  }
}
```

```json [Windows]
{
  "mcpServers": {
    "genhai_cua": {
      "type": "stdio",
      "command": "cmd",
      "args": ["/c", "genhai", "--profile", "cua-mcp"],
      "env": { "GENHAI_CUA_CONSENT": "elicit" }
    }
  }
}
```

:::

On macOS, replace `/absolute/path/to/genhai` with the path returned by `which genhai`.

<a id="available-tools"></a>
## Available tools

| Tool | Description |
| --- | --- |
| `cua_get_api_reference` | Returns the `cua` API reference. The server asks the model to call this tool at the start of each conversation. |
| `cua_run_code` | Runs a TypeScript program and returns its text output and screenshots. Variables and handles persist across calls on the same connection. |
| `cua_reset` | Clears variables, imports, app objects, and window objects for the connection. Existing app permissions stay in effect. |

Only `cua_run_code` takes parameters:

| Parameter | Required | Description |
| --- | --- | --- |
| `code` | Yes | TypeScript program that uses the `cua` API to interact with apps. |
| `description` | Yes | One sentence describing what the program does. |
| `timeoutMs` | No | Timeout in milliseconds. Defaults to `120000`, with a maximum of `600000`. |

<a id="environment-variables"></a>
## Environment variables

Set these optional variables in the `env` object of your MCP client's server configuration:

| Variable | Default | Description |
| --- | --- | --- |
| `GENHAI_HOME` | `~/.genhai` on macOS, `%USERPROFILE%\.genhai` on Windows | Stores profiles, session logs, and screenshots. |
| `GENHAI_CUA_CONSENT` | `elicit` | With `elicit`, the client asks for approval. With `allow`, GENHAI automatically approves all app and pointer access requests for the connection. |
| `GENHAI_CUA_WORKSPACE` | `$GENHAI_HOME/cua-mcp/workspace` | Working directory for programs. Specify an absolute path. |
| `GENHAI_PERMISSION_MODE` | `workspace-write` | Controls program file access: `workspace-write` limits writes to the workspace, `read-only` prevents writes, and `danger-full-access` removes file access restrictions. |

<a id="further-exploration"></a>
## Further Exploration

- [Computer use](./computer-use.md) — enable and use computer use directly inside GENHAI, including macOS permissions and source-build setup.
- [Computer use subsystem](../../subsystems/computer-use.md) — provider registration, events, and shared capabilities.
- [Computer Use MCP server](../../../packages/computer-use/cua-mcp/README.md) — Codex setup, Python runtime usage, and MCP server details.
