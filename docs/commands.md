# Aria local commands, API 1

Use `ariactl.exe` in the extracted Windows folder. For development on Linux, use `build/ariactl`. The tool is a short-lived process. It takes arguments directly and returns one UTF-8 JSON object followed by a newline on stdout. The exceptions are `help`, `--help` and an empty invocation, which print readable help.

There is no listening service. Run the tool under the same user as the widget. Use an argument array from a local assistant. Never treat task titles or returned JSON as shell code. Display and edit only the records the user authorized.

## Profile and commands

The Windows profile defaults to `%LOCALAPPDATA%\Aria`. Linux uses `$XDG_DATA_HOME/aria` or `~/.local/share/aria`. A leading `--data-dir PATH` selects an isolated folder. The running widget must use the identical folder. Prefer an absolute path.

```text
ariactl [--data-dir PATH] list [--day YYYY-MM-DD]
ariactl [--data-dir PATH] get ID
ariactl [--data-dir PATH] add --title TEXT [--day YYYY-MM-DD] [--at HH:MM]
ariactl [--data-dir PATH] edit ID --rev N [--title TEXT] [--day YYYY-MM-DD] [--at HH:MM|none] [--done true|false]
ariactl [--data-dir PATH] delete ID --rev N
ariactl [--data-dir PATH] focus start|stop|status|history
ariactl [--data-dir PATH] layout show
ariactl [--data-dir PATH] layout export --file NEW.json
ariactl [--data-dir PATH] layout apply|import --file PRESET.json --rev N
ariactl [--data-dir PATH] layout set COMPONENT --rev N [--box X,Y,W,H] [--preset academy|magic|clay|silver|inherit] [--slot KEY=VALUE]
ariactl [--data-dir PATH] layout set global --rev N [--preset academy|magic|clay|silver] [--slot KEY=VALUE]
```

- Dates are Beijing calendar days (fixed UTC+08:00) from 1971-01-01 through 2999-12-31. A new task defaults to today. Without `--day`, list returns all days, in day and time order with pool items at the end of each day.
- Start times run from 00:00 through 23:55, in five-minute increments. Omit a time when creating a pool task. `--at none` on edit clears the time without changing completion. No duration is required.
- Titles contain 1 to 160 Unicode scalar values on one line. The application trims ordinary surrounding spaces and rejects invalid UTF-8, controls and certain invisible formatting characters. Unknown and duplicate options fail.
- A task ID is an opaque string of 32 lowercase hexadecimal digits. It survives edits and moves. A task revision starts at 1. A real change increments it once. A no-op keeps both the task revision and plan serial.
- `edit` requires at least one field. Omitted fields are preserved. `--done true` completes a task in place. Deleting a task permanently removes its reminder. The CLI does not prompt.
- Focus history is ordered by insertion. Epoch timestamps and durations are integer seconds. An active interval is described by `since` and `elapsed`. Stop returns a session with `id`, `start`, `end` and `seconds`.

## Layout commands

Layout responses contain `api`, `ok`, a profile-local `revision` starting at 0 and the complete `layout`. An assistant should read `layout show`, patch only the requested fields, and pass that revision on the write. An unchanged write preserves the revision. On exit 3, inspect the latest layout before deciding what still applies. Use `layout export` with a new JSON path to obtain a standalone preset. See the [editor guide](component-editor.md) for supported slots, examples and legacy imports.

## Synthetic example

A successful `add --title "Return library books" --day 2031-04-04` returns an object of this shape. The values below are illustrative.

```json
{
  "api": 1,
  "ok": true,
  "serial": 1,
  "task": {
    "id": "14f3dd238c2b46c18873df2fa39f9b24",
    "revision": 1,
    "title": "Return library books",
    "day": "2031-04-04",
    "at": null,
    "done": false
  }
}
```

Use the ID and current revision supplied by the tool. This Python example runs entirely in a temporary profile and leaves the user's plan alone.

```python
import json
from pathlib import Path
import subprocess
import tempfile

binary = Path("ariactl.exe").resolve()
with tempfile.TemporaryDirectory(prefix="aria-demo-") as folder:
    def run(*args):
        p = subprocess.run(
            [str(binary), "--data-dir", folder, *args],
            capture_output=True, text=True, encoding="utf-8", timeout=10,
        )
        result = json.loads(p.stdout)
        if p.returncode or not result["ok"] or result["api"] != 1:
            raise RuntimeError(result)
        return result

    task = run("add", "--title", "Return library books", "--day", "2031-04-04")["task"]
    task = run("edit", task["id"], "--rev", str(task["revision"]), "--at", "14:35")["task"]
    task = run("edit", task["id"], "--rev", str(task["revision"]), "--done", "true")["task"]
    assert run("get", task["id"])["task"]["at"] == "14:35"
    print(run("list", "--day", "2031-04-04"))
    run("delete", task["id"], "--rev", str(task["revision"]))
```

On PowerShell versions that decode piped output using a legacy code page, set `[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)` before parsing non-ASCII output. Console output goes through the Windows Unicode API. Pipes carry UTF-8.

## Responses and conflicts

Successful task and focus commands include `api`, `ok` and the plan-wide `serial`. The payload key is `tasks`, `task`, `deleted`, `sessions` or `session` as appropriate. Every focus operation also reports `active`, `since` and `elapsed`. Reminder bookkeeping can advance the serial without invalidating a task revision. There is no conditional write on the entire serial.

| Exit | Meaning | What to do |
| --- | --- | --- |
| 0 | Success | Use the returned revision on the next edit. |
| 2 | Invalid request | Correct the arguments, title, day or time. |
| 3 | Stale revision or conflicting focus state | Fetch the current record, layout or focus status. Compare the changed fields with the user's intent before issuing a new command. |
| 4 | Missing task | Refresh the list. Do not recreate it without a reason. |
| 5 | Storage, plan-format or lock failure | Keep the original file. Retry a busy lock after a short delay. Back up a damaged profile before repair. |
| 6 | Local dependency unavailable | Check the OS error and retry when available. |

A stale edit can return `{"api":1,"ok":false,"code":3,"error":"This task changed. Read it again before editing."}`. An operation that fails validation or revision checks does not rewrite the plan.

If a child process times out or its output is lost, inspect the list before retrying an add. Creation has no client-supplied idempotency key. For edits and deletion, read the current task or confirm its absence. Never repair a conflict by overwriting `plan.json`.

## Visibility and recovery

The desktop observes its profile directory and coalesces change notifications for about 65 ms. If observation cannot be registered, it retries reads every 15 seconds. Look at the matching day and page in the widget. Finishing a modal dialog may be necessary before an external change appears. A stale editor cannot silently overwrite a concurrent CLI edit.

The on-disk format is an internal snapshot. Version 1 of this command protocol is the supported editing boundary. To back up a profile, quit Aria, finish any command processes and copy the entire profile to private storage.
