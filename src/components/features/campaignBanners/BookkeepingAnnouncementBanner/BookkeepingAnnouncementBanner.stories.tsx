import { type Meta, type StoryObj } from '@storybook/react-vite'

import { BannerActionType, BannerVariant } from '@schemas/features/campaignBanners/banner'
import { BookkeepingAnnouncementBanner } from '@features/campaignBanners/BookkeepingAnnouncementBanner/BookkeepingAnnouncementBanner'

import { bannersInEveryPlacement, makeBanner } from '@fixtures/campaignBanners/mocks'
import { get as getBanners } from '@msw/api/businesses/[business-id]/banners/get'
import { handlers } from '@msw/handlers'

const banners = [
  makeBanner({
    id: '00000000-0000-4000-8000-000000000001',
    actions: [{ type: BannerActionType.Download, label: 'Download', primary: true, url: 'https://example.com/tax-packet.xlsx' }],
  }),
  makeBanner({
    id: '00000000-0000-4000-8000-000000000002',
    templateKey: 'TEST_BANNER',
    variant: BannerVariant.INFO,
    title: 'Test banner',
    description: 'This is a test banner from your bookkeeping team. You can dismiss it.',
    actions: [{ type: BannerActionType.Link, label: 'Learn more', primary: true, url: 'https://www.layerfi.com' }],
  }),
  makeBanner({
    id: '00000000-0000-4000-8000-000000000003',
    templateKey: null,
    variant: BannerVariant.SUCCESS,
    title: 'Your December books are closed',
    description: 'Your profit and loss for December is ready to review.',
    actions: [],
  }),
  makeBanner({
    id: '00000000-0000-4000-8000-000000000004',
    templateKey: null,
    variant: BannerVariant.WARNING,
    title: 'Upload your 1099s by January 31',
    description: 'Your bookkeeper needs them to finish your 2026 tax packet.',
    actions: [{ type: BannerActionType.Link, label: 'How to find them', primary: false, url: 'https://www.layerfi.com' }],
  }),
  makeBanner({
    id: '00000000-0000-4000-8000-000000000005',
    templateKey: null,
    variant: BannerVariant.ERROR,
    title: 'We could not reach your bank',
    description: 'Some transactions may be missing until the connection is restored.',
    actions: [],
  }),
]

const docsBanners = [
  makeBanner({
    id: '00000000-0000-4000-8000-000000000011',
    templateKey: null,
    variant: BannerVariant.WARNING,
    title: 'Quarterly estimated taxes are due January 15',
    description: 'Review your tax estimate and make your fourth-quarter payment before the deadline.',
    actions: [{ type: BannerActionType.Link, label: 'Learn more', primary: true, url: 'https://www.layerfi.com' }],
  }),
  makeBanner({
    id: '00000000-0000-4000-8000-000000000012',
    templateKey: null,
    variant: BannerVariant.INFO,
    title: 'Your bookkeeping team is out of office December 24 to 26',
    description: 'We will reply to your messages when we are back on December 29.',
    actions: [],
  }),
]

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
      handlers: [getBanners.mock(bannersInEveryPlacement(banners)), ...handlers],
    },
  },
}

export const Docs: Story = {
  tags: ['public-api', 'docs-screenshot'],
  parameters: {
    msw: {
      handlers: [getBanners.mock(bannersInEveryPlacement(docsBanners)), ...handlers],
    },
  },
}
