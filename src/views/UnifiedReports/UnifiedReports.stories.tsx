import { type Meta, type StoryObj } from '@storybook/react-vite'
import { userEvent, within } from 'storybook/test'

import { type UnifiedReportsInitialState } from '@internal-types/features/unifiedReports/initialState'
import { type UnifiedReportNavigationVariant } from '@internal-types/features/unifiedReports/navigationVariant'
import { type DateSelectionMode } from '@utils/shared/date/dateRange'
import { UnifiedReports } from '@views/UnifiedReports/UnifiedReports'
import {
  emptyTaxPacketsHandler,
  preparingTaxPacketsHandler,
  taxPacketsConfigHandler,
} from '@views/UnifiedReports/UnifiedReports.storyData'

import { handlers } from '@msw/handlers'
import { announcementBannerHandler } from '@testUtils/storybook/data/campaignBanners'

type UnifiedReportsStoryArgs = {
  navigationVariant: UnifiedReportNavigationVariant
  showTitle: boolean
  dateSelectionMode: DateSelectionMode
  initialState?: UnifiedReportsInitialState
}

const meta: Meta<UnifiedReportsStoryArgs> = {
  title: 'Components/UnifiedReports',
  component: UnifiedReports,
  parameters: {
    controls: { include: ['navigationVariant', 'showTitle', 'dateSelectionMode', 'initialState'] },
  },
  args: {
    navigationVariant: 'sidebar',
    showTitle: true,
    dateSelectionMode: 'full',
  },
  argTypes: {
    navigationVariant: {
      control: 'radio',
      options: ['sidebar', 'menu'],
      description: 'Desktop shows a sidebar tree; `menu` swaps it for the in-header mega menu.',
    },
    showTitle: {
      control: 'boolean',
      description: 'Toggles the "Reports" view header.',
    },
    dateSelectionMode: {
      control: 'radio',
      options: ['full', 'month', 'year'] satisfies DateSelectionMode[],
      description: 'How report controls read from the global date store.',
    },
    initialState: {
      control: false,
      description: 'Initial landing state (e.g. `{ reportKey: "BALANCE_SHEET" }`), applied when the report configuration first loads. See the `DeepLinkedReport` story.',
    },
  },
}

export default meta

type Story = StoryObj<UnifiedReportsStoryArgs>

export const Default: Story = {
  tags: ['public-api', 'docs-screenshot'],
}

export const MenuNavigation: Story = {
  tags: ['public-api'],
  args: { navigationVariant: 'menu' },
}

export const DeepLinkedReport: Story = {
  args: { initialState: { reportKey: 'BALANCE_SHEET' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)

    await canvas.findByRole('heading', { name: 'Balance Sheet' }, { timeout: 10_000 })
  },
}

export const MegaMenuOpen: Story = {
  args: { navigationVariant: 'menu' },
  tags: ['docs-screenshot'],
  parameters: { chromatic: { viewports: [1280] } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    // The mega menu renders in a popover portaled to the body, outside the canvas.
    const overlay = within(canvasElement.ownerDocument.body)

    await userEvent.click(await canvas.findByRole('button', { name: /Switch report/ }))
    await overlay.findByText('Cash Flow Statement', undefined, { timeout: 10_000 })
  },
}

export const AnnouncementBanner: Story = {
  name: 'Announcement banner',
  parameters: {
    msw: { handlers: [announcementBannerHandler, ...handlers] },
  },
}

const taxPacketsStory = (extraHandlers: typeof handlers = []): Story => ({
  args: { initialState: { reportKey: 'TAX_PACKETS' } },
  parameters: {
    msw: { handlers: [taxPacketsConfigHandler, ...extraHandlers, ...handlers] },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)

    await canvas.findByRole('heading', { name: 'Tax Packets' }, { timeout: 10_000 })
  },
})

export const TaxPackets: Story = {
  name: 'Tax packets',
  ...taxPacketsStory(),
}

export const TaxPacketsPreparing: Story = {
  name: 'Tax packets: preparing',
  ...taxPacketsStory([preparingTaxPacketsHandler]),
}

export const TaxPacketsEmpty: Story = {
  name: 'Tax packets: empty',
  ...taxPacketsStory([emptyTaxPacketsHandler]),
}
