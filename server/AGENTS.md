# Rules for `server/`

The general rules are in the root [`AGENTS.md`](../AGENTS.md).

- MCP tools are read-only. A tool never receives SQL, a URL or a table name from the model.
- Validation errors report paths and codes, never received values.
- Thresholds live in `src/insights.ts` and are mirrored in [`docs/mcp.md`](../docs/mcp.md#starting-thresholds). Change both.
- A change to the upload format changes `src/ingest.ts`, [`docs/data-format.md`](../docs/data-format.md) and `db/schema.sql` together.
- After changing resources, tools or `.env.example`, run `npm run interfaces`.
- Every feature comes with tests; every bug fix comes with a test that fails without it.
