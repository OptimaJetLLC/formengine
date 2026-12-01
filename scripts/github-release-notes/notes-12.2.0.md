_November 29, 2026_

## Overview

FormEngine 12.2.0 lets embedding hosts disable designer global shortcuts, remap them, or run the same actions through [IFormBuilder](https://formengine.io/documentation/api-reference/@react-form-builder/designer/interfaces/IFormBuilder). Designer Monaco JSON editors format on open and paste. Designer `node` slots can hold button components. [MtButton](https://formengine.io/documentation/components-library/mantine/button) `leftSection` / `rightSection` no longer produce nested `<button>` markup in the designer. Dependency security updates land in the monorepo and examples.

### Why update

- Use [hotkeys](https://formengine.io/documentation/api-reference/@react-form-builder/designer/interfaces/FormBuilderProps#hotkeys) when the host owns Ctrl/Cmd+S, Ctrl/Cmd+P, or other chords, and call matching methods on [IFormBuilder](https://formengine.io/documentation/api-reference/@react-form-builder/designer/interfaces/IFormBuilder).
- Open Edit JSON and property JSON editors with formatted buffers.
- Place buttons in designer `node` slots, including Mantine [MtButton](https://formengine.io/documentation/components-library/mantine/button) sections.
- Apply the security dependency bumps below.

## Key features

- [Designer hotkeys](https://formengine.io/documentation/formengine-designer/features/designer-customization#designer-hotkeys): `hotkeys={false}` or per-action `bindings`. [IFormBuilder](https://formengine.io/documentation/api-reference/@react-form-builder/designer/interfaces/IFormBuilder) exposes `deleteSelected`, `cloneSelected`, `save`, `print`, `undo`, and `redo`.
- Optional Monaco autoformat for Designer JSON editors (on open / value flush, and on paste / type).

## Changelog

### Update instructions

Update packages to 12.2.0. If you embed the designer and need custom keyboard handling, see [Designer hotkeys](https://formengine.io/documentation/formengine-designer/features/designer-customization#designer-hotkeys).

### Features

- Add [hotkeys](https://formengine.io/documentation/api-reference/@react-form-builder/designer/interfaces/FormBuilderProps#hotkeys) on [FormBuilder](https://formengine.io/documentation/api-reference/@react-form-builder/designer/interfaces/FormBuilderProps) to disable or remap designer global shortcuts. Matching actions are available on [IFormBuilder](https://formengine.io/documentation/api-reference/@react-form-builder/designer/interfaces/IFormBuilder). See [Designer hotkeys](https://formengine.io/documentation/formengine-designer/features/designer-customization#designer-hotkeys).
- Add optional Monaco autoformat for Designer JSON code editors (format on open / value flush and on paste / type).

### Bug fixes

- Fix designer `node` slots so they can contain buttons. The nested-slot picker is no longer a `<button>`, which unblocks [MtButton](https://formengine.io/documentation/components-library/mantine/button) `leftSection` / `rightSection` as `node` props.
- Align the Playwright Docker image with npm Playwright `1.65.1`.

### Resources

- Retarget in-repo GitHub URLs and badges to [OptimaJetLLC/formengine](https://github.com/OptimaJetLLC/formengine).

### Security

- Bumped `undici` from `6.29.0` to `6.29.1` in examples (GHSA-qrxm-fqhp-jwvm, CVE-2026-87018).
- Bumped `ajv` from `8.17.1` to `8.20.0` (CVE-2025-69873).
- Bumped `ajv` from `8.12.0` to `8.20.0` (CVE-2025-69873).
- Bumped `compression` from `1.8.1` to `1.8.2` (GHSA-vc2v-76pw-4v95).
- Bumped `estree-util-value-to-estree` from `3.2.1` to `3.5.0`.
- Bumped `path-to-regexp` from `1.8.0` to `1.9.0`.
- Bumped `launch-editor` from `2.14.1` to `2.14.2`.
- Bumped `body-parser` from `1.20.8` to `1.20.9` in examples (CVE-2026-111181 / GHSA-27r3-jxmh-p828).
- Bumped `body-parser` from `1.20.6` to `1.20.9` in examples (CVE-2026-111181 / GHSA-27r3-jxmh-p828).
- Bumped `@hono/node-server` from `2.1.5` to `2.1.11` in examples (GHSA-qhm2-7mpr-ghjp, GHSA-8wcc-wqxr-28qp).
- Bumped `fast-uri` from `3.1.8` to `3.1.9` in examples (GHSA-w74x-v6f9-j3xg, CVE-2026-110306).
- Bumped `serialize-javascript` from `7.1.2` to `7.1.4` in examples (GHSA-m5mm-p8h7-m29v).
- Bumped `multer` from `2.3.0` to `2.5.0` in examples (CVE-2026-113872 / GHSA-q7qp-rjg7-q26m).
- Bumped `proxy-addr` from `2.0.7` to `2.0.8` in examples (CVE-2026-90711 / GHSA-jqcg-44mw-7w3h).
- Bumped `next` from `16.3.3` to `16.4.5` in examples (GHSA-mfr8-8qww-v76h, GHSA-vc7v-qv4w-wrv8, GHSA-vvgp-ww4w-46vf, GHSA-rhh4-g77r-r9qj, GHSA-pc58-hwjq-p385, GHSA-7qx7-33qx-rqx2).

### Chore

- Bumped `actions/checkout` from `6` to `7`.
- Bumped `actions/github-script` from `7` to `9`.
- Bumped `actions/stale` from `10` to `11`.
- Bumped `json-schema-typed` from `8.0.2` to `9.0.0`.
- Bumped `i18next` from `21.10.0` to `26.7.2` in examples.
- Bumped `@react-form-builder/designer` from `11.1.0` to `12.1.0` in examples.
- Bumped `@react-form-builder/indexed-db-form-storage` from `11.1.0` to `12.1.0` in examples.
- Bumped `qs` from `6.16.0` to `6.16.2` in examples.
- Bumped `follow-redirects` from `1.16.1` to `1.16.3` in examples.
- Bumped `hono` from `4.13.13` to `4.13.22` in examples.
- Bumped `monaco-editor` from `0.57.0` to `0.58.0`.
- Bumped `@modelcontextprotocol/sdk` from `1.31.0` to `1.32.1` in examples.
- Bumped `@angular/cli` from `21.2.26` to `21.2.31` in examples.
- Bumped `@biomejs/biome` from `2.6.6` to `2.6.8`.
- Bumped `@eslint-react/eslint-plugin` from `5.30.2` to `5.30.5`.
- Bumped `@vitest/browser` from `5.1.0` to `5.1.1`.
- Bumped `@vitest/browser-playwright` from `5.1.0` to `5.1.1`.
- Bumped `@vitest/ui` from `5.1.0` to `5.1.1`.
- Bumped `eslint-plugin-jsdoc` from `65.4.5` to `65.4.12`.
- Bumped `lerna` from `10.1.1` to `10.1.3`.
- Bumped `vitest` from `5.1.0` to `5.1.1`.
- Bumped `i18next-browser-languagedetector` from `8.3.0` to `8.3.1`.
- Bumped `postcss` from `8.5.32` to `8.5.33`.
- Bumped `mobx` from `7.1.6` to `7.1.7`.
- Bumped `mobx-react` from `10.0.3` to `10.0.4`.
- Bumped `react-dropzone` from `20.2.0` to `20.2.1`.
- Bumped `@astrojs/markdown-remark` from `7.3.8` to `7.3.10`.
- Bumped `@astrojs/mdx` from `8.1.5` to `8.1.6`.
- Bumped `astro` from `7.4.11` to `7.4.13`.
- Bumped `axe-core` from `4.14.0` to `4.14.1`.
- Bumped `skia-canvas` from `4.0.0` to `4.0.1`.
- Upgrade with-angular-forms examples to Angular 22.
- Bumped `zod` from `4.6.5` to `4.6.7` in examples.
- Bumped `vite` from `8.3.6` to `8.4.0` in examples.
- Bumped `vite` from `6.4.3` / `6.4.4` to `6.4.5` in examples.
- Bumped `postcss-selector-parser` from `7.1.6` to `7.2.1` in examples.
- Bumped `postcss-selector-parser` from `6.1.4` to `6.1.6` in examples.
- Bumped `signature_pad` from `5.1.4` to `5.1.5`.
- Bumped `enhanced-resolve` from `5.26.2` to `5.27.0`.
- Split Dependabot npm config into root and examples blocks.
- Ignore Dependabot major updates for bootstrap (RJSF v6 defaults to BS3).
- Revert accidental `initial` commit on master.
