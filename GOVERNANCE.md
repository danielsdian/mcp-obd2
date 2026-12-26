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

Only the maintainer administers the repository and its secrets (and, if the continuity arrangement below takes effect, the trusted person). New permissions are granted only for a concrete need, at the lowest level that covers it.

## Continuity

Everything needed to work on the project is in this repository, and it depends on no service of the maintainer. Anyone can fork it and continue with the whole history, under the AGPL-3.0.

### If the maintainer becomes unavailable

**Continuity arrangement (recorded on 2026-12-14 for the maintainer's projects).** The maintainer ([@danielsdian](https://github.com/danielsdian)) gave a trusted person a sealed envelope with the access and recovery data of the GitHub account, instructions for the first week and a signed authorization to administer the project. The person knows when to open it: death, incapacity, unavailability without contact, or a request by the maintainer. With the envelope open they can, within a week, create and close issues, accept changes and publish versions.

**What that person is not.** They are not a second maintainer day to day and do not review pull requests. The arrangement only takes effect in the cases above.

**What stays out of this repository.** Passwords, recovery codes, the detailed contents of the envelope and its location are not recorded here or in any file, issue or pull request.

**Review.** The arrangement is reviewed every 12 months (next: December 2027), and the review is recorded here by pull request.

## License

The maintainer holds the copyright and may offer commercial licenses alongside the AGPL-3.0.
