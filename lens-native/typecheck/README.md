# Compile-only type shims

These minimal declarations let a developer run `tsc -p lens-native/tsconfig.typecheck.json` and catch syntax/type mistakes in the standalone controller on a normal computer. They are **not** the real Lens Studio TypeScript SDK and do not establish that an asset, decorator, package import, rendering path or InteractionKit event works in Lens Studio. Always compile again in Lens Studio's Logger/TypeScript Status panel and test in Preview through CLAD.
