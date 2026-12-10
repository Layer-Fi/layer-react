import { BannerPlacement } from '@schemas/features/campaignBanners/bannerPlacement'
import { Container } from '@blocks/Layout/Container/Container'
import { CampaignBanners } from '@features/campaignBanners/CampaignBanners/CampaignBanners'

export const BookkeepingAnnouncementBanner = () => (
  <Container name='BookkeepingAnnouncementBanner' transparentBg>
    <CampaignBanners placement={BannerPlacement.STANDALONE} />
  </Container>
)
