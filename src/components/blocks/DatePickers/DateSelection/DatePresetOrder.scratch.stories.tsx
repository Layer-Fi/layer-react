import { type Meta, type StoryObj } from '@storybook/react-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'

import { LedgerDateStoreProvider } from '@providers/features/generalLedger/LedgerDateStore/LedgerDateStoreProvider'
import { GlobalDateRangeSelection } from '@blocks/DatePickers/DateSelection/GlobalDateRangeSelection'
import { LedgerDateRangeSelection } from '@blocks/DatePickers/DateSelection/LedgerDateRangeSelection'

import { makeBusiness } from '@fixtures/business/mocks'
import { FIXTURE_YEAR, FIXTURE_YEAR_RANGE } from '@fixtures/constants/fixtureYear'
import { get as getBusiness } from '@msw/api/businesses/[business-id]/get'
import { handlers } from '@msw/handlers'
import { PinnedGlobalDateRange } from '@testUtils/storybook/decorators/PinnedGlobalDateRange'

const EXPECTED_ORDER = ['This Month', 'Last Month', 'This Quarter', 'Last Quarter', 'This Year', 'Last Year', 'All Time']

const meta: Meta = {
  title: 'Blocks/DatePickers/DatePresetOrder',
  parameters: {
    msw: { handlers: [getBusiness.mock(makeBusiness({ activationAt: new Date(FIXTURE_YEAR - 1, 0, 1) })), ...handlers] },
    chromatic: { viewports: [1280] },
  },
  decorators: [
    Story => (
      <div style={{ padding: '2rem', minHeight: '24rem' }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = await canvas.findByRole('combobox', { name: 'Report period' })
    await userEvent.click(input)
    await waitFor(async () => {
      const options = within(canvasElement.ownerDocument.body).getAllByRole('option')
      await expect(options.map(o => o.textContent)).toEqual(EXPECTED_ORDER)
    })
  },
}

export default meta

type Story = StoryObj

export const LedgerMenuOpen: Story = {
  render: () => (
    <LedgerDateStoreProvider>
      <LedgerDateRangeSelection />
    </LedgerDateStoreProvider>
  ),
}

export const GlobalMenuOpen: Story = {
  render: () => (
    <PinnedGlobalDateRange dateRange={FIXTURE_YEAR_RANGE}>
      <GlobalDateRangeSelection />
    </PinnedGlobalDateRange>
  ),
}
