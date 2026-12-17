import { type PropsWithChildren } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { GridList } from 'react-aria-components/GridList'
import { describe, expect, it, vi } from 'vitest'

import { BookkeepingStatus } from '@schemas/features/bookkeeping/bookkeepingStatus'
import { LinkedAccountsProvider } from '@providers/features/linkedAccounts/LinkedAccounts/LinkedAccountsProvider'
import { LinkedAccountGridItem, type LinkedAccountGridItemProps } from '@features/linkedAccounts/LinkedAccountGridItem/LinkedAccountGridItem'

import { makeBankAccount } from '@fixtures/bankAccounts/mocks'
import { makeBookkeepingStatus } from '@fixtures/bookkeeping/mocks'
import { get as getBookkeepingStatus } from '@msw/api/businesses/[business-id]/bookkeeping/status/get'
import { post as postPlaidUpdateModeLink } from '@msw/api/businesses/[business-id]/plaid/update-mode-link/post'
import { server } from '@msw/node'
import { NOW } from '@testUtils/dates/fixedDates'
import { getCallArgs } from '@testUtils/mocks/getCallArgs'
import { LayerTestProvider } from '@testUtils/render/LayerTestProvider'
import { spyOnEndpoint } from '@testUtils/requests/spyOnEndpoint'

vi.mock('react-plaid-link', () => ({
  usePlaidLink: () => ({ open: () => undefined, ready: false }),
}))

const PLAID_ACCOUNT_MISSING_OPENING_BALANCE = makeBankAccount({
  notifications: [{ type: 'OPENING_BALANCE_MISSING' }],
})

const CUSTOM_ACCOUNT_MISSING_OPENING_BALANCE = makeBankAccount({
  notifications: [{ type: 'OPENING_BALANCE_MISSING' }],
  externalAccounts: PLAID_ACCOUNT_MISSING_OPENING_BALANCE.externalAccounts.map(externalAccount => ({
    ...externalAccount,
    externalAccountSource: 'CUSTOM',
    userCreated: true,
    connectionExternalId: null,
  })),
})

const BROKEN_PLAID_ACCOUNT = makeBankAccount({
  externalAccounts: [{
    ...makeBankAccount().externalAccounts[0]!,
    updateType: 'BACKGROUND',
    lastSyncedAt: NOW,
    connectionNeedsRepairAsOf: NOW,
  }],
})

const AWAITING_CONFIRMATION_PLAID_ACCOUNT = makeBankAccount({
  externalAccounts: [{
    ...makeBankAccount().externalAccounts[0]!,
    notifications: [{ type: 'CONFIRM_UNIQUE' }],
  }],
})

const GridListWrapper = ({ children }: PropsWithChildren) => (
  <LayerTestProvider>
    <LinkedAccountsProvider>
      <GridList aria-label='Linked accounts'>{children}</GridList>
    </LinkedAccountsProvider>
  </LayerTestProvider>
)

const renderGridItem = (props: LinkedAccountGridItemProps) => {
  const user = userEvent.setup()
  const repairRequest = spyOnEndpoint(postPlaidUpdateModeLink)

  return {
    user,
    repairRequest,
    ...render(<LinkedAccountGridItem {...props} />, { wrapper: GridListWrapper }),
  }
}

describe(LinkedAccountGridItem, () => {
  it('offers to add an opening balance for a non-Plaid account missing one', async () => {
    const { user } = renderGridItem({ account: CUSTOM_ACCOUNT_MISSING_OPENING_BALANCE })

    await user.click(await screen.findByRole('button', { name: 'Account options' }))

    expect(await screen.findByRole('menuitem', { name: 'Add opening balance' })).toBeInTheDocument()
  })

  it('does not offer to add an opening balance for a Plaid account missing one', async () => {
    const { user } = renderGridItem({ account: PLAID_ACCOUNT_MISSING_OPENING_BALANCE })

    await user.click(await screen.findByRole('button', { name: 'Account options' }))

    expect(await screen.findByRole('menu')).toBeInTheDocument()
    expect(screen.queryByRole('menuitem', { name: 'Add opening balance' })).not.toBeInTheDocument()
  })

  it('shows a reconnect footer for a broken background connection by default', async () => {
    renderGridItem({ account: BROKEN_PLAID_ACCOUNT })

    expect(await screen.findByText('Disconnected')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Reconnect/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Fix account' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Refresh now' })).not.toBeInTheDocument()
  })

  it('presents a broken connection as a green refresh pill that still repairs it', async () => {
    const { user, repairRequest } = renderGridItem({ account: BROKEN_PLAID_ACCOUNT, showRepairAsRefresh: true })

    const refreshPill = await screen.findByRole('button', { name: 'Refresh now' })
    expect(refreshPill).toHaveAttribute('data-variant', 'success')
    expect(screen.queryByRole('button', { name: 'Fix account' })).not.toBeInTheDocument()

    await user.click(refreshPill)

    await waitFor(() => expect(repairRequest).toHaveBeenCalled())
    const [record] = getCallArgs(repairRequest)
    expect(record.body).toEqual({ plaid_item_id: 'plaid_connection_4821' })
  })

  describe('with active bookkeeping', () => {
    const mockBookkeepingStatus = (status: BookkeepingStatus) => {
      server.use(getBookkeepingStatus.mock(makeBookkeepingStatus({ status })))
    }

    it.each([BookkeepingStatus.ACTIVE, BookkeepingStatus.ONBOARDING])(
      'hides unlink and delete actions when bookkeeping is %s',
      async (status) => {
        mockBookkeepingStatus(status)
        const { user } = renderGridItem({ account: CUSTOM_ACCOUNT_MISSING_OPENING_BALANCE, showUnlinkItem: true })

        await user.click(await screen.findByRole('button', { name: 'Account options' }))

        expect(await screen.findByRole('menuitem', { name: 'Add opening balance' })).toBeInTheDocument()
        await waitFor(() => expect(screen.queryByRole('menuitem', { name: 'Delete account' })).not.toBeInTheDocument())
        expect(screen.queryByRole('menuitem', { name: /^Unlink/ })).not.toBeInTheDocument()
      },
    )

    it('renders no options menu for a healthy Plaid account', async () => {
      mockBookkeepingStatus(BookkeepingStatus.ACTIVE)
      renderGridItem({ account: makeBankAccount(), showUnlinkItem: true })

      await waitFor(() => expect(screen.queryByRole('button', { name: 'Account options' })).not.toBeInTheDocument())
    })

    it('hides the duplicate confirmation pill', async () => {
      mockBookkeepingStatus(BookkeepingStatus.ACTIVE)
      renderGridItem({ account: AWAITING_CONFIRMATION_PLAID_ACCOUNT })

      await waitFor(() => expect(screen.queryByRole('button', { name: 'Confirm account' })).not.toBeInTheDocument())
    })

    it('still offers to reconnect a broken connection', async () => {
      mockBookkeepingStatus(BookkeepingStatus.ACTIVE)
      renderGridItem({ account: BROKEN_PLAID_ACCOUNT })

      expect(await screen.findByRole('button', { name: /^Reconnect/ })).toBeInTheDocument()
    })

    it('keeps unlink actions when bookkeeping is paused', async () => {
      mockBookkeepingStatus(BookkeepingStatus.BOOKKEEPING_PAUSED)
      const { user } = renderGridItem({ account: makeBankAccount() })

      await user.click(await screen.findByRole('button', { name: 'Account options' }))

      expect(await screen.findByRole('menuitem', { name: 'Unlink account' })).toBeInTheDocument()
    })
  })
})
