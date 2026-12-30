import {lazy} from 'react'
import {ClientOnly} from '~/components/client-only'

const BuilderClient = lazy(() => import('~/components/builder.client.js'))

export default function Builder_index() {
  return (
    <ClientOnly>
      <BuilderClient />
    </ClientOnly>
  )
}
