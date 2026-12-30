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
