import { useTranslation } from 'react-i18next'

import { BannerPlacement } from '@schemas/features/campaignBanners/bannerPlacement'
import { GlobalYearPicker } from '@blocks/DatePickers/GlobalYearPicker/GlobalYearPicker'
import { Header } from '@blocks/Layout/Header/Header'
import { HeaderCol } from '@blocks/Layout/Header/HeaderCol'
import { HeaderRow } from '@blocks/Layout/Header/HeaderRow'
import { View } from '@blocks/Layout/View/View'
import { CampaignBanners } from '@features/campaignBanners/CampaignBanners/CampaignBanners'
import { MileageTrackingStats } from '@features/mileage/MileageTrackingStats/MileageTrackingStats'
import { TripsRouter } from '@features/mileage/TripsRouter/TripsRouter'

export const MileageTracking = ({ showTitle = true }: { showTitle?: boolean }) => {
  const { t } = useTranslation()

  return (
    <View
      notification={<CampaignBanners placement={BannerPlacement.MILEAGE_TRACKING} />}
      title={t('views:MileageTracking.label.mileage_tracking', 'Mileage Tracking')}
      showHeader={showTitle}
      header={(
        <Header>
          <HeaderRow>
            <HeaderCol>
              <GlobalYearPicker />
            </HeaderCol>
          </HeaderRow>
        </Header>
      )}
    >
      <MileageTrackingStats />
      <TripsRouter />
    </View>
  )
}
