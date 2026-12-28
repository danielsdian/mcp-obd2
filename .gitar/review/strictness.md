# Review strictness

## Critical findings

- Any write to the car, or a command outside the allow-list.
- A server write without preview and confirmation.
- A secret, token, real domain, VIN, location or trip data in the repository. Name the file and line without repeating the value.

## How to review

- Treat as important: new or fixed code without a test, a weakened test, and documentation that no longer matches the code.
- Check edge cases, error handling, input limits and the effect of the change outside the edited lines.
- Check that the Conventional Commits title and the description match the diff.
- Do not give an approved verdict while a critical or important finding has no fix or written justification.
