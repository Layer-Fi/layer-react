import { Download, ExternalLink, RefreshCcw } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { LayerEventComponent, LayerEventType } from '@schemas/common/layerEvents'
import { type BannerAction, BannerActionType, type BannerDownloadAction, BannerVariant } from '@schemas/features/campaignBanners/banner'
import { type BannerPlacement } from '@schemas/features/campaignBanners/bannerPlacement'
import { useGetServerPathDownload } from '@hooks/utils/download/useGetServerPathDownload'
import { useEmitLayerEvent } from '@hooks/utils/events/useEmitLayerEvent'
import { usePostDismissBanner } from '@api/businesses/[business-id]/banners/[banner-id]/dismiss/post'
import { useGetBanners } from '@api/businesses/[business-id]/banners/get'
import { AnimatedElement } from '@components/utility/AnimatedElement/AnimatedElement'
import { AnimatedPresenceList } from '@components/utility/AnimatedPresenceList/AnimatedPresenceList'
import InvisibleDownload, { useInvisibleDownload } from '@components/utility/InvisibleDownload'
import { Banner, BannerButton, type BannerButtonProps, type BannerProps } from '@ui/Banner/Banner'
import { LinkButton } from '@ui/Button/LinkButton'
import { VStack } from '@ui/Stack/Stack'

import './campaignBanners.scss'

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

type CampaignBannerDownloadActionProps = Omit<CampaignBannerActionProps, 'action'> & {
  action: BannerDownloadAction
  variant: BannerButtonProps['variant']
}

const CampaignBannerDownloadAction = ({ action, variant, onPress, onDownload }: CampaignBannerDownloadActionProps) => {
  const { t } = useTranslation()
  const { trigger, isMutating, isError } = useGetServerPathDownload({
    requestPath: action.requestPath,
    swrOptions: { onSuccess: ({ presignedUrl }) => onDownload(presignedUrl) },
  })

  return (
    <BannerButton
      variant={variant}
      isPending={isMutating}
      isDisabled={isMutating}
      onPress={() => {
        onPress()
        void trigger()
      }}
    >
      {isError ? t('common:action.retry_label', 'Retry') : action.label}
      {isError ? <RefreshCcw size={ACTION_ICON_SIZE} /> : <Download size={ACTION_ICON_SIZE} />}
    </BannerButton>
  )
}

const CampaignBannerAction = ({ action, onPress, onDownload }: CampaignBannerActionProps) => {
  const variant = action.primary ? 'solid' : 'outlined'

  switch (action.type) {
    case BannerActionType.Download:
      return <CampaignBannerDownloadAction action={action} variant={variant} onPress={onPress} onDownload={onDownload} />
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
  const { data } = useGetBanners()
  // A dismissed banner leaves `banners` but stays in each placement's IDs, so skip IDs with no banner.
  const banners = data && (data.byPlacement[placement] ?? []).flatMap(id => data.banners[id] ?? [])
  const { trigger: dismissBanner } = usePostDismissBanner()
  const { invisibleDownloadRef, triggerInvisibleDownload } = useInvisibleDownload()
  const emitLayerEvent = useEmitLayerEvent(LayerEventComponent.CampaignBanners)

  return (
    <>
      {/*
        Not ConditionalList: its empty state would unmount AnimatePresence before the last banner's exit plays.
        Mount it once banners load, so they don't animate in.
      */}
      {banners && (
        <AnimatedPresenceList>
          {banners.map((banner, index) => (
            <AnimatedElement key={banner.id} variant='dismiss' className='Layer__CampaignBanners__Item'>
              <VStack pbs={index === 0 ? 'lg' : 'sm'} className='Layer__CampaignBanners__ItemSpacing'>
                <Banner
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
              </VStack>
            </AnimatedElement>
          ))}
        </AnimatedPresenceList>
      )}
      <InvisibleDownload ref={invisibleDownloadRef} />
    </>
  )
}
