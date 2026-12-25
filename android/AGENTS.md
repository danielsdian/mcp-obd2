# Rules for `android/`

The general rules are in the root [`AGENTS.md`](../AGENTS.md).

- Every command sent to the adapter goes through `CommandAllowList`. Widening the list needs a maintainer decision and a change to [`docs/obd2.md`](../docs/obd2.md#allowed-commands).
- `core/` stays pure Kotlin, with no Android dependency.
- Decoders return nothing for input they do not understand; they never guess and never throw.
- A new PID needs a line in [`testdata/pid-vectors.tsv`](../testdata/pid-vectors.tsv), in `docs/obd2.md` and in `server/src/pids.ts`.
