# Installation

There is nothing to install on a phone or a car yet. This covers the development environment, the released server and how releases are made.

## Requirements

| Tool | Version | For |
| :---- | :---- | :---- |
| Node.js | 22 or newer | `server/` |
| JDK | 17 or newer | `android/` |
| Gradle | 8.14 or newer | `android/` |
| Docker | Optional | A throwaway PostgreSQL for the database tests |

## Server

```bash
git clone https://github.com/danielsdian/mcp-obd2.git
cd mcp-obd2/server
npm ci
npm run check
```

## Install and uninstall the server

<!-- x-release-please-start-version -->

The package is not published to a registry. Download it from the [latest release](https://github.com/danielsdian/mcp-obd2/releases/latest), or pack it from a clone. It then installs like any npm package, and `--prefix` chooses another location.

```bash
cd mcp-obd2/server
npm ci
npm pack
npm install -g ./mcp-obd2-server-0.1.2.tgz
mcp-obd2 # MCP server over stdio; Ctrl+C to stop
npm uninstall -g mcp-obd2-server
```

<!-- x-release-please-end -->

## Releases

[release-please](https://github.com/googleapis/release-please) keeps a release pull request open with the next version, computed from the Conventional Commits, and its changelog. Merging that pull request creates the tag `vX.Y.Z` and a draft release; [`release.yml`](../.github/workflows/release.yml) then publishes a container image on GitHub Container Registry, attaches the npm package, its CycloneDX SBOM, `SHA256SUMS` and provenance to the release, and publishes it. Nothing is published before that merge.

The image carries an SBOM too and is scanned with Trivy, at release time and weekly from `main`. Image and release files are built and attested by the reusable workflow [`release-build.yml`](../.github/workflows/release-build.yml), with [SLSA](https://slsa.dev) Build Level 3 provenance. Release tags cannot be moved or deleted, so a fix ships as a new version.

<!-- x-release-please-start-version -->

To run and verify the [latest release](https://github.com/danielsdian/mcp-obd2/releases/latest):

```bash
docker pull ghcr.io/danielsdian/mcp-obd2:v0.1.2
gh attestation verify oci://ghcr.io/danielsdian/mcp-obd2:v0.1.2 --repo danielsdian/mcp-obd2 \
  --signer-workflow danielsdian/mcp-obd2/.github/workflows/release-build.yml
docker run -i --rm ghcr.io/danielsdian/mcp-obd2:v0.1.2   # MCP over stdio

gh release download v0.1.2 --repo danielsdian/mcp-obd2
sha256sum -c SHA256SUMS
gh attestation verify mcp-obd2-server-0.1.2.tgz --repo danielsdian/mcp-obd2 \
  --signer-workflow danielsdian/mcp-obd2/.github/workflows/release-build.yml
```

<!-- x-release-please-end -->

## Database tests

They are skipped without `DATABASE_URL`. To run them against a throwaway PostgreSQL:

```bash
docker run --rm -d --name obd2-test -e POSTGRES_PASSWORD=test -p 127.0.0.1:55432:5432 postgres:18
DATABASE_URL=postgres://postgres:test@127.0.0.1:55432/postgres npm test
docker stop obd2-test
```

The tests create their own schema and drop it at the end.

## Kotlin module

```bash
cd android
gradle check
```

## Trying the MCP server

```bash
cd server
npm run build
npx @modelcontextprotocol/inspector node dist/index.js
```

It serves the two [resources](mcp.md#resources-implemented); there are no tools yet.
