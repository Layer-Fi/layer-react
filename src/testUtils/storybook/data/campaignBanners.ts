import { bannersInEveryPlacement, makeBanner } from '@fixtures/campaignBanners/mocks'
import { get as getBanners } from '@msw/api/businesses/[business-id]/banners/get'

export const announcementBannerHandler = getBanners.mock(bannersInEveryPlacement([makeBanner()]))
