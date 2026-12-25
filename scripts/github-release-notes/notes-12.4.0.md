# FormEngine 12.4.0

_December 25, 2026_

## Overview

In Designer, a blue dot shows which tabs contain custom CSS for the selected device. In the example below, Component sets the placeholder color and Wrapper adds padding and a background. Both dots stay visible as you switch tabs.

![Blue dots mark custom CSS on both the Component and Wrapper tabs](https://formengine.io/documentation/assets/component-styling/component-styling-09.png)

This release also fixes the Angular and Remix examples and includes dependency security updates.

## Changelog

### Update instructions

Update your FormEngine packages together to `12.4.0`. If you pin MobX, make sure your version satisfies the new peer dependency `^7.1.8`.

### Features

- Find [custom styles](https://formengine.io/documentation/formengine-designer/features/component-styling#finding-custom-styles) in the Styles for className and Inline styles editors. Each tab tracks its own code. Clearing the code removes the dot, and changing a property such as Width outside the editor leaves it unchanged. ([#120](https://github.com/OptimaJetLLC/formengine/issues/120) / [#121](https://github.com/OptimaJetLLC/formengine/pull/121))

### Enhancements

- Keep intentionally blank Designer labels empty after the localization upgrade. Missing labels still use the fallback language, and custom locale codes continue to load their dictionaries on demand. ([#111](https://github.com/OptimaJetLLC/formengine/issues/111) / [#110](https://github.com/OptimaJetLLC/formengine/pull/110))
- Update drag handling in [Sortable List](https://formengine.io/documentation/components-library/structure-components/sortable-list) and file validation in [Uploader](https://formengine.io/documentation/components-library/fields-components/uploader). ([#117](https://github.com/OptimaJetLLC/formengine/pull/117))

### Bug fixes

- Keep form data and validation messages current in the [Angular examples](https://formengine.io/documentation/angular-integration). Closing the booking dialog now preserves the Designer preview and the values you entered. ([#125](https://github.com/OptimaJetLLC/formengine/pull/125))
- Fix the peer dependency conflict during `npm install` in the [Remix v2 example](https://formengine.io/documentation/usage-with-remix) by using Vite 6.4.6. ([#124](https://github.com/OptimaJetLLC/formengine/pull/124))
- Draw the final segment of each stroke in [Signature](https://formengine.io/documentation/formengine-designer/components/signature). ([#117](https://github.com/OptimaJetLLC/formengine/pull/117))

### Resources

- Add local setup instructions for Form Builder and Form Viewer to the [README](https://github.com/OptimaJetLLC/formengine#readme). ([#90](https://github.com/OptimaJetLLC/formengine/pull/90))
- List pages in sidebar order in the [documentation index](https://formengine.io/documentation/llms.txt). The [full Markdown export](https://formengine.io/documentation/llms-full.txt) and per-page Markdown now preserve source code examples, tables, and diagrams. ([#98](https://github.com/OptimaJetLLC/formengine/pull/98) / [#102](https://github.com/OptimaJetLLC/formengine/pull/102))

### Security

- Bumped `@tiptap/core` from `3.20.1` to `3.35.2` in examples. ([#89](https://github.com/OptimaJetLLC/formengine/pull/89))
- Bumped `cross-spawn` from `7.0.6` to `7.1.2` in examples (GHSA-w3gc-668g-rf8f, GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh). ([#89](https://github.com/OptimaJetLLC/formengine/pull/89))
- Bumped `css-what` from `8.0.0` to `8.1.0` in examples (GHSA-2xp8-p559-r942, GHSA-9j36-46c5-8qff). ([#97](https://github.com/OptimaJetLLC/formengine/pull/97))
- Bumped `dompurify` from `3.4.15` to `3.4.17` in examples. ([#89](https://github.com/OptimaJetLLC/formengine/pull/89) / [#94](https://github.com/OptimaJetLLC/formengine/pull/94))
- Bumped `domutils` from `4.0.2` to `4.1.2` in examples (GHSA-67qx-9g9r-35qr, GHSA-42h4-gpjh-8xhf, GHSA-qx47-vpjg-465w, GHSA-5pwf-qwq7-cwxj, GHSA-f3vc-4w2g-4762, GHSA-pvqx-4ghw-x6gp). This update also includes fixes in `dom-serializer` (GHSA-q2fm-67v7-6h8w, GHSA-w993-rw2g-cjqj). ([#123](https://github.com/OptimaJetLLC/formengine/pull/123))
- Bumped `es-toolkit` from `1.52.0` to `1.54.0`. ([#122](https://github.com/OptimaJetLLC/formengine/pull/122))
- Bumped `i18next` from `26.7.2` to `27.2.16` (GHSA-8wxj-2q28-5gvw, GHSA-5xg9-f724-hv46). ([#110](https://github.com/OptimaJetLLC/formengine/pull/110) / [#114](https://github.com/OptimaJetLLC/formengine/pull/114) / [#118](https://github.com/OptimaJetLLC/formengine/pull/118))
- Bumped `koa` from `3.2.1` to `3.3.1` (GHSA-xg89-7mxm-hc49). ([#116](https://github.com/OptimaJetLLC/formengine/pull/116))
- Bumped `minimatch` from `11.0.9` to `11.0.13` in examples. ([#94](https://github.com/OptimaJetLLC/formengine/pull/94))
- Bumped `postcss-selector-parser` from `6.1.5` to `6.1.6`. ([#126](https://github.com/OptimaJetLLC/formengine/pull/126))
- Bumped `semver` from `6.3.1` to `6.3.2` in examples. ([#105](https://github.com/OptimaJetLLC/formengine/pull/105))
- Bumped `vite` from `8.3.6` to `8.4.4` in the FormData example and from `8.4.0` to `8.4.4` in the other Vite 8 examples. ([#94](https://github.com/OptimaJetLLC/formengine/pull/94) / [#105](https://github.com/OptimaJetLLC/formengine/pull/105))
- Bumped `vite` from `7.3.7` to `7.3.8` in the Remix v2 example before switching back to `6.4.6` for Remix compatibility. ([#105](https://github.com/OptimaJetLLC/formengine/pull/105) / [#124](https://github.com/OptimaJetLLC/formengine/pull/124))

### Chore

- Align the Biome schema and formatting with the installed CLI. ([#88](https://github.com/OptimaJetLLC/formengine/pull/88) / [#108](https://github.com/OptimaJetLLC/formengine/pull/108) / [#117](https://github.com/OptimaJetLLC/formengine/pull/117))
- Update jsdom test expectations and prevent a lingering sidebar tooltip from blocking the next browser test. ([#106](https://github.com/OptimaJetLLC/formengine/issues/106) / [#107](https://github.com/OptimaJetLLC/formengine/pull/107) / [#119](https://github.com/OptimaJetLLC/formengine/pull/119))
- Update the nginx Docker image from `1.31.10-alpine3.24` to `1.31.11-alpine3.24` and refresh its digest. ([#91](https://github.com/OptimaJetLLC/formengine/pull/91) / [#92](https://github.com/OptimaJetLLC/formengine/pull/92) / [#95](https://github.com/OptimaJetLLC/formengine/pull/95) / [#96](https://github.com/OptimaJetLLC/formengine/pull/96))
- Disable major Docker image updates in Renovate. ([#93](https://github.com/OptimaJetLLC/formengine/pull/93))
- Bumped `@biomejs/biome` from `2.6.8` to `2.6.11`. ([#87](https://github.com/OptimaJetLLC/formengine/pull/87) / [#99](https://github.com/OptimaJetLLC/formengine/pull/99) / [#117](https://github.com/OptimaJetLLC/formengine/pull/117))
- Bumped `@dnd-kit/abstract` from `0.5.3` to `0.5.4`. ([#117](https://github.com/OptimaJetLLC/formengine/pull/117))
- Bumped `@dnd-kit/dom` from `0.5.3` to `0.5.4`. ([#117](https://github.com/OptimaJetLLC/formengine/pull/117))
- Bumped `@dnd-kit/react` from `0.5.3` to `0.5.4`. ([#117](https://github.com/OptimaJetLLC/formengine/pull/117))
- Bumped `@eslint-react/eslint-plugin` from `5.30.5` to `5.30.9`. ([#87](https://github.com/OptimaJetLLC/formengine/pull/87) / [#99](https://github.com/OptimaJetLLC/formengine/pull/99) / [#117](https://github.com/OptimaJetLLC/formengine/pull/117))
- Bumped `@microsoft/api-extractor` from `7.60.1` to `7.60.2`. ([#87](https://github.com/OptimaJetLLC/formengine/pull/87))
- Bumped `@playwright/test` from `1.65.1` to `1.65.2`. ([#99](https://github.com/OptimaJetLLC/formengine/pull/99))
- Bumped `@testing-library/jest-dom` from `7.0.1` to `8.0.0`. ([#115](https://github.com/OptimaJetLLC/formengine/pull/115))
- Bumped `@types/estree` from `1.0.8` to `1.0.11`. ([#117](https://github.com/OptimaJetLLC/formengine/pull/117))
- Bumped `@types/google.maps` from `3.66.10` to `3.67.1`. ([#104](https://github.com/OptimaJetLLC/formengine/pull/104) / [#117](https://github.com/OptimaJetLLC/formengine/pull/117))
- Bumped `@types/node` from `26.6.6` to `26.6.12`. ([#87](https://github.com/OptimaJetLLC/formengine/pull/87) / [#117](https://github.com/OptimaJetLLC/formengine/pull/117))
- Bumped `@typescript-eslint/eslint-plugin` from `8.73.0` to `8.75.0`. ([#104](https://github.com/OptimaJetLLC/formengine/pull/104) / [#114](https://github.com/OptimaJetLLC/formengine/pull/114))
- Bumped `@typescript-eslint/parser` from `8.73.0` to `8.75.0`. ([#104](https://github.com/OptimaJetLLC/formengine/pull/104) / [#114](https://github.com/OptimaJetLLC/formengine/pull/114))
- Bumped `@typescript-eslint/typescript-estree` from `8.73.0` to `8.75.0`. ([#104](https://github.com/OptimaJetLLC/formengine/pull/104) / [#114](https://github.com/OptimaJetLLC/formengine/pull/114))
- Bumped `@vitejs/plugin-react` from `6.3.0` to `6.3.1`. ([#99](https://github.com/OptimaJetLLC/formengine/pull/99))
- Bumped `@vitest/browser` from `5.1.1` to `5.1.2`. ([#87](https://github.com/OptimaJetLLC/formengine/pull/87))
- Bumped `@vitest/browser-playwright` from `5.1.1` to `5.1.2`. ([#87](https://github.com/OptimaJetLLC/formengine/pull/87))
- Bumped `@vitest/ui` from `5.1.1` to `5.1.2`. ([#87](https://github.com/OptimaJetLLC/formengine/pull/87))
- Bumped `antd` from `6.7.1` to `6.7.4`. ([#87](https://github.com/OptimaJetLLC/formengine/pull/87) / [#99](https://github.com/OptimaJetLLC/formengine/pull/99) / [#117](https://github.com/OptimaJetLLC/formengine/pull/117))
- Bumped `astro` from `7.4.13` to `7.4.14`. ([#99](https://github.com/OptimaJetLLC/formengine/pull/99))
- Bumped `ctrf-cli` from `0.5.0` to `0.6.0`. ([#104](https://github.com/OptimaJetLLC/formengine/pull/104))
- Bumped `enhanced-resolve` from `5.27.0` to `5.27.2`. ([#87](https://github.com/OptimaJetLLC/formengine/pull/87) / [#99](https://github.com/OptimaJetLLC/formengine/pull/99))
- Bumped `eslint` from `10.15.0` to `10.16.0`. ([#104](https://github.com/OptimaJetLLC/formengine/pull/104))
- Bumped `eslint-import-resolver-typescript` from `4.4.5` to `4.4.6`. ([#99](https://github.com/OptimaJetLLC/formengine/pull/99))
- Bumped `eslint-plugin-import-x` from `4.18.1` to `4.19.1`. ([#114](https://github.com/OptimaJetLLC/formengine/pull/114) / [#117](https://github.com/OptimaJetLLC/formengine/pull/117))
- Bumped `eslint-plugin-jsdoc` from `65.4.12` to `65.7.5`. ([#104](https://github.com/OptimaJetLLC/formengine/pull/104) / [#114](https://github.com/OptimaJetLLC/formengine/pull/114) / [#117](https://github.com/OptimaJetLLC/formengine/pull/117))
- Bumped `eslint-plugin-unicorn` from `79.0.0` to `80.0.0`. ([#112](https://github.com/OptimaJetLLC/formengine/pull/112))
- Bumped `i18next-resources-to-backend` from `1.2.4` to `1.3.1`. ([#104](https://github.com/OptimaJetLLC/formengine/pull/104) / [#118](https://github.com/OptimaJetLLC/formengine/pull/118))
- Bumped `jsdom` from `30.1.3` to `31.3.0`. ([#107](https://github.com/OptimaJetLLC/formengine/pull/107))
- Bumped `knip` from `6.45.1` to `6.53.0`. ([#104](https://github.com/OptimaJetLLC/formengine/pull/104) / [#114](https://github.com/OptimaJetLLC/formengine/pull/114))
- Bumped `lefthook` from `2.2.2` to `2.3.3`. ([#87](https://github.com/OptimaJetLLC/formengine/pull/87) / [#114](https://github.com/OptimaJetLLC/formengine/pull/114) / [#117](https://github.com/OptimaJetLLC/formengine/pull/117))
- Bumped `mdast-util-gfm` from `3.0.0` to `3.1.0`. ([#104](https://github.com/OptimaJetLLC/formengine/pull/104))
- Bumped `mdast-util-mdx-jsx` from `3.2.0` to `3.2.2`. ([#117](https://github.com/OptimaJetLLC/formengine/pull/117))
- Bumped `mdast-util-to-markdown` from `2.1.2` to `2.2.6`. ([#104](https://github.com/OptimaJetLLC/formengine/pull/104) / [#117](https://github.com/OptimaJetLLC/formengine/pull/117))
- Bumped `mobx` from `7.1.7` to `7.1.8`. ([#87](https://github.com/OptimaJetLLC/formengine/pull/87))
- Bumped `npm-run-all2` from `9.0.4` to `9.1.0`. ([#104](https://github.com/OptimaJetLLC/formengine/pull/104))
- Bumped `playwright` from `1.65.1` to `1.65.2`. ([#99](https://github.com/OptimaJetLLC/formengine/pull/99))
- Bumped `playwright-ctrf-json-reporter` from `0.2.0` to `0.4.0`. ([#104](https://github.com/OptimaJetLLC/formengine/pull/104) / [#114](https://github.com/OptimaJetLLC/formengine/pull/114))
- Bumped `postcss` from `8.5.33` to `8.5.34`. ([#87](https://github.com/OptimaJetLLC/formengine/pull/87))
- Bumped `re-resizable` from `6.11.2` to `6.11.3`. ([#99](https://github.com/OptimaJetLLC/formengine/pull/99))
- Bumped `react-colorful` from `5.8.1` to `5.9.0`. ([#87](https://github.com/OptimaJetLLC/formengine/pull/87) / [#114](https://github.com/OptimaJetLLC/formengine/pull/114))
- Bumped `react-dropzone` from `20.2.1` to `20.2.3`. ([#117](https://github.com/OptimaJetLLC/formengine/pull/117))
- Bumped `react-i18next` from `17.1.13` to `18.0.3`. ([#110](https://github.com/OptimaJetLLC/formengine/pull/110) / [#118](https://github.com/OptimaJetLLC/formengine/pull/118))
- Bumped `remark-mdx` from `3.1.0` to `3.1.1`. ([#117](https://github.com/OptimaJetLLC/formengine/pull/117))
- Bumped `rimraf` from `6.1.4` to `6.1.5`. ([#117](https://github.com/OptimaJetLLC/formengine/pull/117))
- Bumped `sharp` from `0.35.5` to `0.35.6`. ([#87](https://github.com/OptimaJetLLC/formengine/pull/87))
- Bumped `signature_pad` from `5.1.5` to `5.1.9`. ([#87](https://github.com/OptimaJetLLC/formengine/pull/87) / [#117](https://github.com/OptimaJetLLC/formengine/pull/117))
- Bumped `skia-canvas` from `4.0.1` to `4.0.2`. ([#99](https://github.com/OptimaJetLLC/formengine/pull/99))
- Bumped `stylelint` from `17.16.0` to `18.2.0`. ([#112](https://github.com/OptimaJetLLC/formengine/pull/112) / [#114](https://github.com/OptimaJetLLC/formengine/pull/114))
- Bumped `stylelint-config-standard` from `40.0.0` to `41.1.0`. ([#112](https://github.com/OptimaJetLLC/formengine/pull/112) / [#114](https://github.com/OptimaJetLLC/formengine/pull/114))
- Bumped `ts-json-schema-generator` from `2.9.0` to `2.10.0`. ([#104](https://github.com/OptimaJetLLC/formengine/pull/104))
- Bumped `typescript-eslint` from `8.73.0` to `8.75.0`. ([#104](https://github.com/OptimaJetLLC/formengine/pull/104) / [#114](https://github.com/OptimaJetLLC/formengine/pull/114))
- Bumped `vega` from `6.4.0` to `6.4.2`. ([#117](https://github.com/OptimaJetLLC/formengine/pull/117))
- Bumped `vega-embed` from `7.3.0` to `7.4.1`. ([#104](https://github.com/OptimaJetLLC/formengine/pull/104) / [#117](https://github.com/OptimaJetLLC/formengine/pull/117))
- Bumped `vitest` from `5.1.1` to `5.1.2`. ([#87](https://github.com/OptimaJetLLC/formengine/pull/87))
