# Tool definition quality (TDQS)

How the MCP tool definitions are written, tested and scored. The guidance was learned on the maintainer's other MCP servers, in their [Glama](https://glama.ai) reviews of December 2026 (see [the original guide, in Portuguese](https://github.com/danielsdian/mcp-superlogica-imobiliarias/blob/main/docs/tdqs-glama.md)).

> **Status:** the server lists **no tools yet**, only resources, so there is nothing to score. The rules below apply from the first tool on.

## What runs where

| When | What | Blocks? |
| :---- | :---- | :---- |
| Every pull request and release build | `server/test/tool-definitions.test.ts`: the minimum each tool must meet | Yes |
| Each release, on demand from `main`, and changes on `main` to `server/src/` (except `version.ts`), the scorer or the server dependencies | [`tdqs.yml`](../.github/workflows/tdqs.yml): `tdqs lint` and the score on [tdqs.dev](https://tdqs.dev), once there are tools | No |
| After Glama publishes a release | The manual review below | No |

`tdqs lint` needs no key. The hosted score needs the `TDQS_API_KEY` repository secret and is skipped without it. The daily quota is shared by all repositories of the account. Scores from tdqs.dev and from Glama differ: do not compare them.

To run both locally without the key reaching the shell history, type it at the prompt of `read`, never in a command:

```bash
cd server
read -rs TDQS_API_KEY && export TDQS_API_KEY
npm run tdqs
unset TDQS_API_KEY
```

## Writing a tool definition

Detail is worth more than brevity. Do not cut information that changes how the tool is used to gain a point. Only facts checked in the code or in a real read go in.

Order that serves every dimension:

1. What the tool does and returns (verb and resource).
2. How the result behaves: stop condition, cuts, order, defaults, ignored input.
3. How each parameter value is interpreted, beyond what the schema already says.
4. When to use another tool, naming it, and when not to use this one.

- Close every input object (`z.strictObject`): the definition test rejects one that accepts any key.
- Full sentences, one subject per paragraph. Chains of `;`, telegraphic fragments, nested parentheses and jargon cost Conciseness.
- A paragraph does not start with a lowercase parameter name.
- Do not break a sentence across lines in the served text; check the description as the client receives it.
- State the condition of each claim ("only on page 1"), and what each call mode returns.
- Do not document what is not a parameter, and check that every tool you name exists.
- Do not repeat the schema: it does not raise Parameters.
- Leave out what the server does not know, such as authentication or rate limits.

## How the score is computed

As published at [tdqs.dev/spec](https://tdqs.dev/spec), read on 2026-12-29. Check the [changelog](https://tdqs.dev/changelog) if the numbers stop adding up.

- **Tool:** Purpose 25%, Usage Guidelines 20%, Behavior 20%, Parameters 15%, Conciseness 10%, Completeness 10%, each from 1 to 5.
- **Definition quality:** `0.6 × mean + 0.4 × lowest tool score`. One weak tool pulls the whole server down.
- **Coherence:** mean of disambiguation, naming, tool count and completeness.
- **Server:** `0.7 × quality + 0.3 × coherence`.
- **Letters:** A from 3.5, B from 3.0, C from 2.0, D from 1.0.

| Dimension | What earns a 5 |
| :---- | :---- |
| Purpose | Specific verb and resource, and the difference from neighbouring tools |
| Usage Guidelines | When to use, when not to, and the alternative by name |
| Behavior | What annotations and schema do not say: pagination, cuts, defaults, errors. Contradicting an annotation scores 1 |
| Parameters | How values are interpreted and how one parameter changes another. With the schema fully described the base is 3 |
| Conciseness | Every sentence carries a fact, essential first. Too short also loses |
| Completeness | Proportional to complexity; with a filled output schema the return need not be described |

The evaluator varies: the same text has moved by a point in one dimension. Do not act on a single point.

## Review after each release

1. Open the server's `/score` page on Glama and confirm the evaluation is of the new release. If it still shows the previous one, come back later.
2. Open every tool and read the comment of **every** dimension, the 5s too: they show what to keep.
3. Start with the lowest tool. If a score dropped, compare with the previous release in `/admin/tdqs` (release selector, sign-in needed).
4. Check each recommendation in the code or in a real read (never a write) before changing text.
5. Run `npm run check` and open a draft pull request only if something changes.
6. Add the round below.

There is no script that collects Glama pages: its [terms](https://glama.ai/policies/terms-of-service) forbid scraping what the API controls.

## Rounds

| Date | Release | Mean of tools | Lowest tool | Server | Comments below 5 |
| :---- | :---- | :---- | :---- | :---- | :---- |
| - | No tools yet | - | - | - | - |
