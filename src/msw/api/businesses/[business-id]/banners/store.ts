import { type Banner } from '@schemas/features/campaignBanners/banner'

import { createMockStore } from '@msw/utils/createMockStore'

export const bannerStore = createMockStore<Banner>(() => [])
