import { omit } from 'lodash-es'

import { post } from '@utils/shared/api/authenticatedHttp'
import { createMutationHook } from '@hooks/utils/swr/createMutationHook'
import { BANNERS_TAG_KEY, useBannersGlobalCacheActions } from '@api/businesses/[business-id]/banners/get'

const dismissBanner = post<
  Record<string, unknown>,
  Record<string, never>,
  { businessId: string, bannerId: string }
>(({ businessId, bannerId }) => `/v1/businesses/${businessId}/banners/${bannerId}/dismiss`)

type DismissBannerArg = {
  bannerId: string
}

export const usePostDismissBanner = createMutationHook({
  tags: [`${BANNERS_TAG_KEY}:dismiss`],
  request: dismissBanner,
  argToParams: ({ bannerId }: DismissBannerArg) => ({ bannerId }),
  argToBody: (_arg: DismissBannerArg) => undefined,
  useOnTriggerSuccess: () => {
    const { patchCache: patchBanners } = useBannersGlobalCacheActions()

    return (_data, { bannerId }) => {
      void patchBanners(
        banners => banners && { ...banners, banners: omit(banners.banners, bannerId) },
        { withRevalidate: false },
      )
    }
  },
})
