import { useGetBanners } from '@api/businesses/[business-id]/banners/get'

/** Loads every live banner when the business mounts, so each view's banners are cached before it renders. */
export const CampaignBannersPrefetcher = () => {
  useGetBanners()

  return null
}
