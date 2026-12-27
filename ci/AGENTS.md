# CI and delivery

The check workflow processes untrusted PRs with read-only permissions. Do not execute pull request code with deployment tokens. Keep third-party actions pinned by commit. Dependabot proposes action updates.

The registry check compares the generated API against source. The pack check uses an allowlist for npm contents. Review any expansion. Run checks from the workspace root.

Publishing and version PRs have separate opt-in repository variables. Keep them independent. See [release instructions](../docs/releasing.md).
