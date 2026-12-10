import { useCallback } from 'react'
import { omit } from 'lodash-es'

import { post } from '@utils/shared/api/authenticatedHttp'
import { withStableTrigger } from '@utils/shared/swr/withStableTrigger'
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

const useDismissBannerMutation = createMutationHook({
  tags: [`${BANNERS_TAG_KEY}:dismiss`],
  request: dismissBanner,
  argToParams: ({ bannerId }: DismissBannerArg) => ({ bannerId }),
  argToBody: (_arg: DismissBannerArg) => undefined,
})

export function usePostDismissBanner() {
  const mutationResponse = useDismissBannerMutation()
  const { patchCache: patchBanners } = useBannersGlobalCacheActions()
  const { trigger: originalTrigger } = mutationResponse

  const stableTrigger = useCallback(
    async (...triggerParameters: Parameters<typeof originalTrigger>) => {
      // Hide the banner before the request lands, so dismissing responds at once.
      void patchBanners(
        banners => banners && { ...banners, banners: omit(banners.banners, triggerParameters[0].bannerId) },
        { withRevalidate: false },
      )
      return originalTrigger(...triggerParameters)
    },
    [originalTrigger, patchBanners],
  )

  return withStableTrigger(mutationResponse, stableTrigger)
}
