import { bannerStore } from '@msw/api/businesses/[business-id]/banners/store'
import { createMockEndpoint } from '@msw/utils/createMockEndpoint'
import { createStoreDeleteResolver } from '@msw/utils/createStoreResolvers'

export const post = createMockEndpoint<undefined, Record<string, never>>({
  method: 'post',
  path: '*/v1/businesses/:businessId/banners/:bannerId/dismiss',
  resolve: createStoreDeleteResolver({
    idParam: 'bannerId',
    store: bannerStore,
  }),
})
