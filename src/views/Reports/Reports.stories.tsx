import { type Meta, type StoryObj } from '@storybook/react-vite'

import { Reports } from '@views/Reports/Reports'

import { announcementBannerHandler } from '@testUtils/storybook/data/campaignBanners'
import { profitAndLossStoryHandlers, withOverviewStoryContext } from '@testUtils/storybook/decorators/profitAndLoss'

const meta: Meta<typeof Reports> = {
  title: 'Views/Reports',
  component: Reports,
  decorators: [withOverviewStoryContext],
}

export default meta

type Story = StoryObj<typeof Reports>

export const AnnouncementBanner: Story = {
  name: 'Announcement banner',
  parameters: {
    msw: { handlers: [announcementBannerHandler, ...profitAndLossStoryHandlers] },
  },
}
