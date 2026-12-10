import { type Meta, type StoryObj } from '@storybook/react-vite'

import { BannerActionType, BannerVariant } from '@schemas/features/campaignBanners/banner'
import { BookkeepingAnnouncementBanner } from '@features/campaignBanners/BookkeepingAnnouncementBanner/BookkeepingAnnouncementBanner'

import { bannersInEveryPlacement, makeBanner } from '@fixtures/campaignBanners/mocks'
import { get as getBanners } from '@msw/api/businesses/[business-id]/banners/get'

const taxPacketBanner = makeBanner({
  actions: [{ type: BannerActionType.Download, label: 'Download', primary: true, url: 'https://example.com/tax-packet.xlsx' }],
})

const testBanner = makeBanner({
  id: '00000000-0000-4000-8000-000000000002',
  templateKey: 'TEST_BANNER',
  variant: BannerVariant.INFO,
  title: 'Test banner',
  description: 'This is a test banner from your bookkeeping team. You can dismiss it.',
  actions: [{ type: BannerActionType.Link, label: 'Learn more', primary: true, url: 'https://www.layerfi.com' }],
})

const meta: Meta<typeof BookkeepingAnnouncementBanner> = {
  title: 'Components/BookkeepingAnnouncementBanner',
  component: BookkeepingAnnouncementBanner,
  parameters: { layout: 'padded' },
}

export default meta

type Story = StoryObj<typeof BookkeepingAnnouncementBanner>

export const Default: Story = {
  tags: ['public-api'],
  parameters: {
    msw: {
      handlers: [getBanners.mock(bannersInEveryPlacement([taxPacketBanner, testBanner]))],
    },
  },
}
