# Repository rules for AI agents

Single set of rules for Claude Code, Codex, Cursor, Copilot and Gemini CLI. `CLAUDE.md` only imports this file.

Android collector (`android/`, Kotlin) and server (`server/`, TypeScript) for read-only OBD-II telemetry. Current phase and next steps: [`docs/plan.md`](docs/plan.md).

## Language

Everything in the repository is in **English**: code, comments, documentation, commit messages and pull requests.

## Where things are

Alert rules in `server/src/insights.ts`; upload contract in `server/src/ingest.ts`; MCP server in `server/src/server.ts`; allow-list and decoding in `android/core/`; shared test vectors in `testdata/`. Read [`server/AGENTS.md`](server/AGENTS.md) or [`android/AGENTS.md`](android/AGENTS.md) before changing code there.

## Inviolable rules

1. **Read-only on the car.** The app only sends the commands listed in [`docs/obd2.md`](docs/obd2.md#allowed-commands). Mode 04, UDS and any write need a maintainer decision.
2. **The server never sends a raw OBD command** to the app.
3. **No secrets and no real data.** No `.env`, tokens, domains, VIN, location or trip CSV. Use `mcp.example.com`.
4. **Data minimization.** No VIN and no GPS in the MVP, and no plate or tax ID in the maintenance and fuel log.
5. **Measured versus hypothesis.** Every insight keeps the measured data apart from the interpretation.
6. **Do not invent** PIDs, formulas, UUIDs or endpoints: what was neither measured nor documented stays "to verify".

## Validation

```bash
cd server && npm ci && npm run check
cd android && gradle check
```

## Commits and pull requests

- Conventional Commits in the pull request title (`feat:`, `fix:`, `docs:`, `ci:`, `deps:`). Squash merge.
- One subject per pull request, using the template. Agents never merge.
- **Agents always open pull requests as drafts.** A non-draft pull request from the maintainer's account is merged automatically once the required checks pass ([`auto-merge.yml`](.github/workflows/auto-merge.yml)), so only the maintainer marks one as ready.
- Agents do not add `Signed-off-by` in the maintainer's name: that signature is theirs. Their pull requests stay in draft until the maintainer signs off the commits.
- `package-lock.json` and `docs/INTERFACES.md` are generated: do not edit by hand.

## License

AGPL-3.0, with dual licensing planned: do not copy third-party code, and only add dependencies whose license allows it. New `.ts`, `.mjs`, `.sh`, `.kt`, `.kts` and `.sql` files start with the SPDX header.
