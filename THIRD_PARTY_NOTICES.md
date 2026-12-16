# Third-Party Notices

## Project License

Original source code, documentation, UI graphics, and the curated 100-recipe structured catalog in **FamilyMenu (妈妈今天做啥菜)** are licensed under the [MIT License](LICENSE). Third-party templates, dependencies, and reference materials retain their respective licenses below.

## Project Template

- **DCloud `dcloudio/uni-preset-vue` (`vite-ts` template)**
  - Reference commit: `f747e3b11c51b3bff6c05e2b54f9a3173a590044`
  - License: Apache License 2.0 (declared on the repository default branch; full text preserved at [`licenses/uni-preset-vue-Apache-2.0.txt`](licenses/uni-preset-vue-Apache-2.0.txt))
  - Usage: Initial uni-app + Vue 3 + Vite + TypeScript scaffolding and shim configuration, trimmed to WeChat Mini Program and H5 targets.

## Recipe Reference Source

- **Anduin2017/HowToCook**
  - Reference commit: `308cc8b7dab1da84b20e7fafdf836a715437f582`
  - License: The Unlicense
  - Usage: Used as a culinary technique and ingredient cross-check reference across 86 matched dishes in the 100-recipe catalog. Exact source URLs and file SHA-256 hashes are recorded in [`data/catalog/source-review.json`](data/catalog/source-review.json). Neither third-party recipe photos nor verbatim recipe collections are bundled.

## npm Dependencies

Installed npm packages retain their own licenses as declared in `package-lock.json` and summarized in [`docs/dependency-licenses.json`](docs/dependency-licenses.json). The dependency tree consists predominantly of permissive licenses (`MIT`, `Apache-2.0`, `ISC`, `BSD-2-Clause`, `BSD-3-Clause`, `BlueOak-1.0.0`, `CC0-1.0`), plus `caniuse-lite` (`CC-BY-4.0`) and `pako` (`MIT AND Zlib`), with no copyleft (GPL/AGPL) dependencies.
