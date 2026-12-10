import { describe, expect, it } from 'vitest'

import type { ProfitAndLoss } from '@schemas/features/profitAndLoss/profitAndLoss'
import { collectExpensesItems, collectRevenueItems, type PnlChartLineItem } from '@utils/features/profitAndLoss/profitAndLoss'

import { makeLineItem } from '@fixtures/profitAndLoss/utils'

const baseReport: ProfitAndLoss = {
  businessId: '00000000-0000-4000-8000-000000000201',
  startDate: new Date(2025, 8, 1),
  endDate: new Date(2025, 8, 30),
  fullyCategorized: false,
  grossProfit: 5000,
  grossProfitPercentDelta: undefined,
  profitBeforeTaxes: 3000,
  profitBeforeTaxesPercentDelta: undefined,
  netProfit: 3000,
  netProfitPercentDelta: undefined,
  income: makeLineItem('REVENUE', 'Revenue', 5000, [makeLineItem('SALES', 'Sales', 5000)]),
  costOfGoodsSold: makeLineItem('COGS', 'Cost of Goods Sold', 0),
  expenses: makeLineItem('OPERATING_EXPENSES', 'Operating Expenses', 2000, [makeLineItem('RENT', 'Rent', 2000)]),
  taxes: makeLineItem('TAXES', 'Taxes', 0),
  customLineItems: null,
  otherOutflows: null,
  uncategorizedInflows: makeLineItem('UNCATEGORIZED_INFLOWS', 'Uncategorized', 1000),
  uncategorizedOutflows: makeLineItem('UNCATEGORIZED_OUTFLOWS', 'Uncategorized', 800),
  personalExpenses: null,
}

const toNamesAndValues = (items: PnlChartLineItem[]) => items.map(({ name, value }) => ({ name, value }))

describe('collectRevenueItems', () => {
  it('shows the full uncategorized amount when nothing awaits input', () => {
    expect(toNamesAndValues(collectRevenueItems(baseReport))).toEqual([
      { name: 'SALES', value: 5000 },
      { name: 'UNCATEGORIZED_INFLOWS', value: 1000 },
    ])
  })

  it('moves the amount awaiting input out of the uncategorized total', () => {
    const report = {
      ...baseReport,
      awaitingInputInflows: makeLineItem('AWAITING_INPUT_INFLOWS', 'Waiting for your input', 300),
    }

    expect(toNamesAndValues(collectRevenueItems(report))).toEqual([
      { name: 'SALES', value: 5000 },
      { name: 'UNCATEGORIZED_INFLOWS', value: 700 },
      { name: 'AWAITING_INPUT_INFLOWS', value: 300 },
    ])
  })
})

describe('collectExpensesItems', () => {
  it('omits the uncategorized item when the whole amount awaits input', () => {
    const report = {
      ...baseReport,
      awaitingInputOutflows: makeLineItem('AWAITING_INPUT_OUTFLOWS', 'Waiting for your input', 800),
    }

    expect(toNamesAndValues(collectExpensesItems(report))).toEqual([
      { name: 'RENT', value: 2000 },
      { name: 'AWAITING_INPUT_OUTFLOWS', value: 800 },
    ])
  })
})
