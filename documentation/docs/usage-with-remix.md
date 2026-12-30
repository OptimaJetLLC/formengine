---
description: 'Use FormEngine in Remix applications: loader/action integration, progressive
  enhancement, form validation, and server-side rendering with Remix forms.'
sidebar_label: Usage with Remix
sidebar_position: 32
slug: /usage-with-remix
title: FormEngine with Remix - Integration Guide
tags: [Remix, React]
---

# FormEngine with Remix - Integration Guide

The FormEngine is fully compatible with the latest versions of the [Remix](https://remix.run/).

:::tip

A fully functional example is available in our [GitHub repository](https://github.com/OptimaJetLLC/formengine), specifically located in the
[examples](https://github.com/OptimaJetLLC/formengine/tree/master/examples/premium/with-remix/with-remix-v2). We encourage you to explore the code to
see how the various components interact and work together seamlessly. If you have any questions or require further assistance, please don't
hesitate to reach out!

:::

## Code changes

Highlighted lines indicate the ones that need attention.

```js
// &att
var x = 42; // highlighted line of code

// &chg
var x = 42; // modified line of code

// &new
var x = 42; // added new line of code

// &del
var x = 42; // deleted line of code
```

## The setup

Keep FormEngine components in `.client.tsx` files so Remix excludes them from the server bundle.
Render them inside a shared `ClientOnly` component. It returns `null` on the server and during hydration, then renders the lazy component
in the browser.

```tsx title='app/components/client-only.tsx'
import {type ReactNode, Suspense, useSyncExternalStore} from 'react'

const subscribe = () => () => {}

export function ClientOnly({children}: {children: ReactNode}) {
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false)

  return hydrated ? <Suspense fallback={null}>{children}</Suspense> : null
}
```

```tsx title='app/routes/viewer._index.tsx'
import {lazy} from 'react'
import {ClientOnly} from '~/components/client-only'

const ViewerClient = lazy(() => import('~/components/viewer.client.js'))

export default function Viewer_index() {
  return (
    <ClientOnly>
      <ViewerClient />
    </ClientOnly>
  )
}
```

## Troubleshooting

The default Remix setup does not support heterogeneous modules (ESM/CJS). If you need support for heterogeneous modules, try adding a
bootloader shim:

```json5 title='package.json'
{
  //...
  "scripts": {
    "build": "remix vite:build",
    // &del>
    "dev": "remix vite:dev",
    // <&del
    // &new>
    "dev": "NODE_OPTIONS=--import=specifier-resolution-node/register remix vite:dev",
    // <&new
    //...
    "devDependencies": {
      //...
      // &new>
      "specifier-resolution-node": "^1.1.4",
      // <&new
      "tailwindcss": "^3.4.4",
      "typescript": "^5.1.6",
      "vite": "^5.1.0",
      "vite-tsconfig-paths": "^4.2.1"
    }
  }
}
```
