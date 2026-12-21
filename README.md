# Layers Function starter

Build a calculated product attribute with TypeScript. The example turns `"  Cotton tee  "` into `"COTTON TEE"`. One repository can hold multiple independent Functions.

## Start locally

Install Git and Node.js 22 with npm. The `layers` CLI is currently in private beta. This repository contains the starter only. You can check the example types without a CLI installation.

```sh
npm ci --ignore-scripts
node node_modules/typescript/bin/tsc --strict --noEmit --target es2020 --module esnext --moduleResolution bundler --lib es2020 extensions/*/index.ts
```

With the beta CLI installed, run the following in your checkout.

```sh
layers doctor
layers functions check
layers functions dev
```

Work in `extensions/title`. Set `type = "calculated_attribute"` and `code = "title"` in `layers.function.toml`. The type selects the Function contract. For a new attribute, the code becomes `calculated.title`. Edit `input.graphql` to select product fields, `schema.json` to describe the result and `index.ts` to implement the synchronous named export `main`. Keep imports local. The hosted compiler disallows loops, recursion, async code and network calls. Use array methods for iteration.

`layers functions typegen` generates `generated.d.ts` from the selected fields and output schema. The offline sample schema covers common fields. Download the store schema for metafields, analytics and additional product fields. A missing product value can be null. A one-field output is a scalar. Multiple fields return an object.

`check` regenerates types, runs strict TypeScript checks, bundles imports and compares parsed fixture output. Add pairs of `NAME.input.json` and `NAME.expected.json` under `fixtures/`. For batch tests use `NAME.batch.input.json` and `NAME.batch.expected.json` with arrays.

```sh
layers functions run --input extensions/title/fixtures/example.input.json
layers functions build
layers generate function sale_badge --type calculated_attribute
layers functions check --code sale_badge
```

After generating a second extension, pass `--code CODE` on every extension command. The code in `layers.function.toml` identifies the extension even if you move its directory.

## Connect a store

Hosted commands require a deployment of the Layers developer API. Sign in with an account that can edit attributes. Use the store UUID returned by `stores`.

```sh
layers login
layers stores
layers functions list --store "$STORE"
layers functions link --store "$STORE" --id "$FUNCTION_ID" --code title
layers functions schema --code title
layers functions typegen --code title
layers functions test --products tee,hoodie --code title
```

For a new Function, use `layers functions create --store "$STORE" --code title --yes` in place of link. It creates an inactive attribute. Review the linked identifiers in the manifest before committing. Keep downloaded schemas, credentials and real store data out of Git. Product tests resolve up to five product handles or IDs and run local code. Use synthetic data in committed fixtures.

## Stage, preview and release

```sh
layers functions deploy --code title --wait
layers functions versions list --code title
layers functions versions show "$VERSION" --code title
layers functions preview --code title --version "$VERSION" --products tee,hoodie
layers functions release --code title --version "$VERSION"
```

Deploy stages one immutable version and returns its ID. Preview runs the hosted version on store products. Local JavaScript tests can differ from hosted execution. Review server diagnostics, timing and input/output sizes before promotion. The source budget is 64 KiB and the hosted artifact budget is 8 MiB. Local checks use a 4 MiB input budget, a 64 KiB output budget and a two-second timeout. The runtime does not expose instruction counts.

The first release command prints the proposed diff and exits without publishing. Confirm with the current ID from version history, or `none` for the first release. Releasing changes live product computation. A stale current ID stops the update.

```sh
layers functions release --code title --version "$VERSION" --expected-current "$CURRENT" --yes
layers functions versions diff "$PREVIOUS" "$VERSION" --code title
layers functions rollback --code title --version "$PREVIOUS" --expected-current "$VERSION" --yes
```

For CI, use a scoped service account with `LAYERS_CLIENT_ID` and `LAYERS_CLIENT_SECRET` from your secret store. Pass `--json` for machine-readable errors. Successful data responses use JSON. Progress goes to stderr. Browser login stores credentials in the system keyring. `layers logout` clears local tokens.
