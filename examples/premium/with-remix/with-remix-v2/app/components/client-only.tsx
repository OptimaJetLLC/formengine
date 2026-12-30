import {type ReactNode, Suspense, useSyncExternalStore} from 'react'

// React uses the server snapshot during hydration. No external updates are needed.
const subscribe = () => () => {}

export function ClientOnly({children}: {children: ReactNode}) {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )

  return hydrated ? <Suspense fallback={null}>{children}</Suspense> : null
}
