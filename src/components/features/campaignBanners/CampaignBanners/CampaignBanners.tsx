import { Download, ExternalLink } from 'lucide-react'

import { LayerEventComponent, LayerEventType } from '@schemas/common/layerEvents'
import { type BannerAction, BannerActionType, BannerVariant } from '@schemas/features/campaignBanners/banner'
import { type BannerPlacement } from '@schemas/features/campaignBanners/bannerPlacement'
import { useEmitLayerEvent } from '@hooks/utils/events/useEmitLayerEvent'
import { usePostDismissBanner } from '@api/businesses/[business-id]/banners/[banner-id]/dismiss/post'
import { useGetBanners } from '@api/businesses/[business-id]/banners/get'
import { ConditionalList } from '@components/utility/ConditionalList'
import InvisibleDownload, { useInvisibleDownload } from '@components/utility/InvisibleDownload'
import { Banner, BannerButton, type BannerProps } from '@ui/Banner/Banner'
import { LinkButton } from '@ui/Button/LinkButton'
import { VStack } from '@ui/Stack/Stack'

const BANNER_VARIANTS: Record<BannerVariant, BannerProps['variant']> = {
  [BannerVariant.NEUTRAL]: 'default',
  [BannerVariant.INFO]: 'info',
  [BannerVariant.SUCCESS]: 'success',
  [BannerVariant.WARNING]: 'warning',
  [BannerVariant.ERROR]: 'error',
}

const ACTION_ICON_SIZE = 16

type CampaignBannerActionProps = {
  action: BannerAction
  onPress: () => void
  onDownload: (url: string) => void
}

const CampaignBannerAction = ({ action, onPress, onDownload }: CampaignBannerActionProps) => {
  const variant = action.primary ? 'solid' : 'outlined'

  switch (action.type) {
    case BannerActionType.Download:
      return (
        <BannerButton
          variant={variant}
          onPress={() => {
            onPress()
            onDownload(action.url)
          }}
        >
          {action.label}
          <Download size={ACTION_ICON_SIZE} />
        </BannerButton>
      )
    case BannerActionType.Link:
      return (
        <LinkButton variant={variant} href={action.url} external onPress={onPress}>
          {action.label}
          <ExternalLink size={ACTION_ICON_SIZE} />
        </LinkButton>
      )
  }
}

type CampaignBannersProps = {
  placement: BannerPlacement
}

export const CampaignBanners = ({ placement }: CampaignBannersProps) => {
  const { data, isLoading, isError } = useGetBanners()
  // A dismissed banner leaves `banners` but stays in each placement's IDs, so skip IDs with no banner.
  const banners = data && (data.byPlacement[placement] ?? []).flatMap(id => data.banners[id] ?? [])
  const { trigger: dismissBanner } = usePostDismissBanner()
  const { invisibleDownloadRef, triggerInvisibleDownload } = useInvisibleDownload()
  const emitLayerEvent = useEmitLayerEvent(LayerEventComponent.CampaignBanners)

  return (
    <ConditionalList
      list={banners ?? []}
      isLoading={isLoading}
      Loading={null}
      isError={isError}
      Error={null}
      Empty={null}
      Container={({ children }) => (
        <VStack gap='sm'>
          {children}
          <InvisibleDownload ref={invisibleDownloadRef} />
        </VStack>
      )}
    >
      {({ item: banner }) => (
        <Banner
          key={banner.id}
          variant={BANNER_VARIANTS[banner.variant]}
          title={banner.title}
          description={banner.description}
          slots={{
            Button: banner.actions.map(action => (
              <CampaignBannerAction
                key={action.label}
                action={action}
                onPress={() => emitLayerEvent({
                  type: LayerEventType.CampaignBannerActionClicked,
                  version: 1,
                  payload: { bannerId: banner.id, templateKey: banner.templateKey ?? null, placement, actionType: action.type },
                })}
                onDownload={url => triggerInvisibleDownload({ url })}
              />
            )),
          }}
          onDismiss={() => {
            emitLayerEvent({
              type: LayerEventType.CampaignBannerDismissed,
              version: 1,
              payload: { bannerId: banner.id, templateKey: banner.templateKey ?? null, placement },
            })
            void dismissBanner({ bannerId: banner.id })
          }}
        />
      )}
    </ConditionalList>
  )
}
