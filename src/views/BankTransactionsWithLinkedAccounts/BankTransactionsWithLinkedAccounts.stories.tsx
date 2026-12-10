import { type Meta, type StoryObj } from '@storybook/react-vite'

import { BookkeepingStatus } from '@schemas/features/bookkeeping/bookkeepingStatus'
import { BankTransactionsWithLinkedAccounts } from '@views/BankTransactionsWithLinkedAccounts/BankTransactionsWithLinkedAccounts'

import { makeBookkeepingStatus } from '@fixtures/bookkeeping/mocks'
import { get as getBankAccounts } from '@msw/api/businesses/[business-id]/bank-accounts/get'
import { get as getBookkeepingStatus } from '@msw/api/businesses/[business-id]/bookkeeping/status/get'
import { handlers } from '@msw/handlers'
import {
  type BankTransactionsStoryArgs as SharedBankTransactionsArgs,
  bankTransactionsStoryDefaultArgs,
  makeBankTransactionsStoryControls,
} from '@testUtils/storybook/controls/bankTransactions'
import {
  type LinkedAccountsStoryArgs as SharedLinkedAccountsArgs,
  linkedAccountsStoryDefaultArgs,
  makeLinkedAccountsStoryControls,
} from '@testUtils/storybook/controls/linkedAccounts'
import { disconnectedBankAccounts } from '@testUtils/storybook/data/bankAccounts'
import { announcementBannerHandler } from '@testUtils/storybook/data/campaignBanners'

type BankTransactionsWithLinkedAccountsStoryArgs =
  SharedBankTransactionsArgs & SharedLinkedAccountsArgs & {
    showTitle: boolean
    title: string
  }

const bankTransactionsControls = makeBankTransactionsStoryControls({ category: 'Bank transactions' })
const linkedAccountsControls = makeLinkedAccountsStoryControls({ category: 'Linked accounts' })

const meta: Meta<BankTransactionsWithLinkedAccountsStoryArgs> = {
  title: 'Views/BankTransactions/WithLinkedAccounts',
  component: BankTransactionsWithLinkedAccounts,
  parameters: {
    controls: {
      include: [
        'showTitle',
        ...linkedAccountsControls.controlNames,
        ...bankTransactionsControls.controlNames,
        'stringOverrides.title',
      ],
    },
  },
  args: {
    showTitle: true,
    ...linkedAccountsStoryDefaultArgs,
    ...bankTransactionsStoryDefaultArgs,
    title: '',
  },
  argTypes: {
    // Deprecated props (`title`, `mode`) and function props are intentionally not knobs.
    showTitle: { control: 'boolean', description: 'Show the view title' },
    ...linkedAccountsControls.argTypes,
    ...bankTransactionsControls.argTypes,
    title: {
      name: 'stringOverrides.title',
      control: 'text',
      description: 'Leave blank to omit the override and use the default.',
      table: { category: 'String overrides' },
    },
  },
  decorators: [
    Story => (
      <div
        className='BankTransactionsWithLinkedAccountsPage'
        style={{ display: 'grid', paddingBlock: '2rem', paddingInline: '3rem' }}
      >
        <div
          className='BankTransactionsWithLinkedAccountsContainer'
          style={{ display: 'grid', minInlineSize: '20rem', maxInlineSize: '80rem' }}
        >
          <Story />
        </div>
      </div>
    ),
  ],
  render: ({ title, ...args }) => (
    <BankTransactionsWithLinkedAccounts
      {...args}
      stringOverrides={title ? { title } : undefined}
    />
  ),
}

export default meta

type Story = StoryObj<BankTransactionsWithLinkedAccountsStoryArgs>

// ACTIVE (a bookkeeping client) disables self-serve categorization.
export const BookkeepingEnabled: Story = {
  tags: ['public-api'],
  parameters: {
    msw: {
      handlers: [
        getBookkeepingStatus.mock(makeBookkeepingStatus({ status: BookkeepingStatus.ACTIVE })),
        ...handlers,
      ],
    },
  },
}

// The global mock's status is NOT_PURCHASED, so categorization is enabled.
export const BookkeepingDisabled: Story = {
  tags: ['public-api', 'docs-screenshot'],
}

// One broken Plaid connection, with the banner opted in so both surfaces show it.
export const DisconnectedAccount: Story = {
  tags: ['public-api'],
  args: { showConnectionAlert: true },
  parameters: {
    msw: { handlers: [getBankAccounts.mock(disconnectedBankAccounts), ...handlers] },
  },
}

export const AnnouncementBanner: Story = {
  name: 'Announcement banner',
  parameters: {
    msw: { handlers: [announcementBannerHandler, ...handlers] },
  },
}
