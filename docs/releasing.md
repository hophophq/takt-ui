# Releasing @hophop-ai/takt

The library ships from `hophophq/takt-ui`. Only [packages/takt](../packages/takt) is publishable. The first release is prepared as 0.1.0. Subsequent changes use Changesets.

## Verify the package

From a clean checkout of the reviewed commit on main, use Node 24 and pnpm 10.19.0.

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm pack:check
pnpm exec playwright install chromium
pnpm test:browser
npm publish ./artifacts/hophop-ai-takt-0.1.0.tgz --access public --ignore-scripts --dry-run
```

Substitute the reviewed version for later releases. Inspect the archive and confirm the npm account has publishing access to the `@hophop-ai` scope. A dry run does not publish.

## First release

After release approval, authenticate to npm and publish the reviewed tarball from the last command by removing `--dry-run`. Verify the installed version and integrity on npm before tagging the matching commit. Leave `TAKT_NPM` disabled during manual publishing to prevent a duplicate attempt.

## Subsequent releases

For version pull requests, enable the repository variable `TAKT_VERSION_PRS` and allow GitHub Actions to create pull requests. Review the version, changelog and package contents before merging.

To opt in to automated publishing, configure an npm trusted publisher for `hophophq/takt-ui`, workflow `release.yml`, environment `npm`. Configure release approvals on the GitHub environment and enable the repository variable `TAKT_NPM`. Push a tag matching the approved version, such as `v0.1.1`, on a commit from main. The workflow validates the tag, repository and package, then publishes the checked archive with provenance. Prerelease versions use the next tag.
