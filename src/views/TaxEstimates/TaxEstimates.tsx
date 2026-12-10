import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { BannerPlacement } from '@schemas/features/campaignBanners/bannerPlacement'
import { TaxEstimatesContextProvider, type TaxEstimatesContextProviderProps } from '@providers/features/taxEstimates/TaxEstimatesContext/TaxEstimatesContextProvider'
import { TaxEstimatesRouteStoreProvider } from '@providers/features/taxEstimates/TaxEstimatesRouteStore/TaxEstimatesRouteStoreProvider'
import { OnboardingStatus, useTaxEstimatesOnboardingStatus } from '@hooks/features/taxEstimates/useTaxEstimatesOnboardingStatus'
import { View } from '@blocks/Layout/View/View'
import { CampaignBanners } from '@features/campaignBanners/CampaignBanners/CampaignBanners'
import { TaxEstimatesViewContent } from '@views/TaxEstimates/TaxEstimatesViewContent'
import { TaxEstimatesViewHeader } from '@views/TaxEstimates/TaxEstimatesViewHeader'

export type TaxEstimatesProps = TaxEstimatesContextProviderProps

export const TaxEstimates = ({ onClickReviewTransactions: onReviewClicked }: TaxEstimatesProps) => {
  return (
    <TaxEstimatesContextProvider onClickReviewTransactions={onReviewClicked}>
      <TaxEstimatesRouteStoreProvider>
        <TaxEstimatesView />
      </TaxEstimatesRouteStoreProvider>
    </TaxEstimatesContextProvider>
  )
}

const TaxEstimatesView = () => {
  const { t } = useTranslation()
  const onboardingStatus = useTaxEstimatesOnboardingStatus()

  const header = useMemo(
    () => onboardingStatus === OnboardingStatus.Onboarded && <TaxEstimatesViewHeader />,
    [onboardingStatus],
  )

  return (
    <View
      notification={<CampaignBanners placement={BannerPlacement.TAX_ESTIMATES} />}
      title={t('common:label.tax_estimates', 'Tax estimates')}
      header={header}
    >
      <TaxEstimatesViewContent />
    </View>
  )
}
