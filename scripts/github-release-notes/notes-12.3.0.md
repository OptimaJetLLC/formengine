# FormEngine 12.3.0

_December 7, 2026_

## Overview

FormEngine 12.3.0 restores RSuite Tab content in Designer and FormViewer when your Content Security Policy (CSP) blocks `unsafe-eval`. Existing forms with Designer-generated tab conditions work without migration. This release also includes dependency security updates.

## Changelog

### Update instructions

Update your FormEngine packages to `12.3.0`. If you manually wrote JavaScript conditions for `RsTab.pane`, review them before upgrading. The built-in resolver displays tab content when the saved condition matches the [documented tab-key format](https://formengine.io/documentation/formengine-designer/features/using-tabs#slot-condition).

### Features

- Use [withSlotConditionResolver](https://formengine.io/documentation/api-reference/@react-form-builder/core/classes/NodeAnnotationBuilder#withslotconditionresolver) to interpret saved conditions for custom component slots without compiling them as JavaScript. ([#82](https://github.com/OptimaJetLLC/formengine/pull/82))

### Bug fixes

- Render the active RSuite Tab pane under strict CSP in Designer and FormViewer. Newly saved tab conditions also support keys with quotes and backslashes. ([#81](https://github.com/OptimaJetLLC/formengine/issues/81) / [#82](https://github.com/OptimaJetLLC/formengine/pull/82))

### Resources

- The [tabs guide](https://formengine.io/documentation/formengine-designer/features/using-tabs) explains how tab conditions and resolvers work under CSP. ([#82](https://github.com/OptimaJetLLC/formengine/pull/82))

### Security

- Bumped `cross-spawn` from `7.0.6` to `7.1.2` (GHSA-w3gc-668g-rf8f, GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh). ([#73](https://github.com/OptimaJetLLC/formengine/pull/73))
- Bumped `eslint` from `10.14.0` to `10.15.0`, which updates its `minimatch` requirement for CVE-2026-118764. ([#71](https://github.com/OptimaJetLLC/formengine/pull/71))
- Bumped `http-proxy-middleware` from `2.0.10` to `2.0.12`. ([#78](https://github.com/OptimaJetLLC/formengine/pull/78))
- Bumped `terser` from `5.31.1` to `5.51.4`. ([#80](https://github.com/OptimaJetLLC/formengine/pull/80))
- Bumped `ws` from `7.5.13` to `7.5.14`. ([#80](https://github.com/OptimaJetLLC/formengine/pull/80))

### Chore

- Set up Node.js in the CLA workflow so it can record signatures. ([#76](https://github.com/OptimaJetLLC/formengine/pull/76))
- Run CI tests for fork pull requests when test license secrets are unavailable, skipping tests that require those keys. ([#77](https://github.com/OptimaJetLLC/formengine/pull/77))
- Bumped `@typescript-eslint/eslint-plugin` from `8.72.2` to `8.73.0`. ([#71](https://github.com/OptimaJetLLC/formengine/pull/71))
- Bumped `@typescript-eslint/parser` from `8.72.2` to `8.73.0`. ([#71](https://github.com/OptimaJetLLC/formengine/pull/71))
- Bumped `@typescript-eslint/typescript-estree` from `8.72.2` to `8.73.0`. ([#71](https://github.com/OptimaJetLLC/formengine/pull/71))
- Bumped `typescript-eslint` from `8.72.2` to `8.73.0`. ([#71](https://github.com/OptimaJetLLC/formengine/pull/71))
