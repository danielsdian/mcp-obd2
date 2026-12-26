# Governance

mcp-obd2 is a small project with a single maintainer.

| Role | Who | Does |
| :---- | :---- | :---- |
| Maintainer | [@danielsdian](https://github.com/danielsdian) | Sets the direction, reviews and merges, handles security reports, manages repository settings |
| Contributors | Anyone opening an issue or pull request | Follow [CONTRIBUTING.md](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md) |
| AI assistants | Claude Code, Copilot, Codex, Cursor, Gemini CLI | Work under human direction, follow [`AGENTS.md`](AGENTS.md), never merge |

## Decisions

- The maintainer has the final say, after discussion in the issue or pull request.
- Changes reach `main` only through pull requests that pass the required checks. The maintainer's own and Dependabot's minor and patch updates are [merged automatically](CONTRIBUTING.md#review-and-merge).
- Anything that writes to the car starts with an issue and a written decision record.

## Sensitive access

Only the maintainer administers the repository and its secrets. New permissions are granted only for a concrete need, at the lowest level that covers it.

## Continuity

There is no continuity arrangement for this repository yet.

## License

The maintainer holds the copyright and may offer commercial licenses alongside the AGPL-3.0.
