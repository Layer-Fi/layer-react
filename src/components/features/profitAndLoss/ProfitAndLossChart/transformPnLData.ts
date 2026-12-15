import type { MonthNameFormatFn } from '@utils/shared/i18n/date/formatters'
import { MonthPattern } from '@utils/shared/i18n/date/patterns'
import { type ProfitAndLossSummaryData } from '@hooks/features/profitAndLoss/useProfitAndLossLTM'
import type { ChartDataPoint } from '@features/profitAndLoss/ProfitAndLossChart/chartDataPoint'

const BASE_LOADING_DEFAULT = 90000

const getBaseLoadingValues = (data?: ProfitAndLossSummaryData[]) => {
  if (!data) return { maxRevenue: BASE_LOADING_DEFAULT, maxExpenses: BASE_LOADING_DEFAULT }

  let maxRevenue = 0
  let maxExpenses = 0

  data.forEach((x) => {
    const revenue = Math.abs(x.income) + Math.abs(x.uncategorizedInflows)
    const expenses = Math.abs(x.totalExpenses) + Math.abs(x.uncategorizedOutflows)
    if (revenue > maxRevenue) maxRevenue = revenue
    if (expenses > maxExpenses) maxExpenses = expenses
  })

  return {
    maxRevenue: maxRevenue === 0 ? BASE_LOADING_DEFAULT : maxRevenue * 0.75,
    maxExpenses: maxExpenses === 0 ? BASE_LOADING_DEFAULT : maxExpenses * 0.75,
  }
}

const getLoadingValues = (index: number, data?: ProfitAndLossSummaryData[]) => {
  const { maxRevenue, maxExpenses } = getBaseLoadingValues(data)
  const wave = Math.pow(-1, index + 1)
  const loadingRevenue = maxRevenue + (maxRevenue * 0.05 * wave * (((index + 1) % 12) + 1))
  const loadingExpenses = maxExpenses + (maxExpenses * 0.05 * wave * (((index + 1) % 2) + 1))

  return { loadingBar: loadingRevenue, loadingBarInverse: -loadingExpenses }
}

const summarizePnL = ({
  pnl,
  index,
  compactView,
  data,
  formatMonthName,
}: {
  pnl: ProfitAndLossSummaryData
  index: number
  compactView: boolean
  data?: ProfitAndLossSummaryData[]
  formatMonthName: MonthNameFormatFn
}): ChartDataPoint => {
  const name = formatMonthName(
    pnl.month,
    compactView ? MonthPattern.MonthNarrow : MonthPattern.MonthShort,
  )

  const { loadingBar, loadingBarInverse } = pnl.isLoading
    ? getLoadingValues(index, data)
    : { loadingBar: 0, loadingBarInverse: 0 }

  const uncategorizedInflows = pnl.uncategorizedInflows - pnl.awaitingInputInflows
  const uncategorizedOutflows = pnl.uncategorizedOutflows - pnl.awaitingInputOutflows

  return {
    name,
    year: pnl.year,
    month: pnl.month,

    netProfit: pnl.netProfit,

    revenue: pnl.income,
    revenueUncategorized: pnl.uncategorizedInflows,
    expenses: pnl.totalExpenses,
    expensesUncategorized: pnl.uncategorizedOutflows,

    revenueBar: pnl.income > 0 ? pnl.income : 0,
    revenueBarInverse: pnl.income < 0 ? pnl.income : 0,
    revenueUncategorizedBar: uncategorizedInflows > 0 ? uncategorizedInflows : 0,
    revenueUncategorizedBarInverse: uncategorizedInflows < 0 ? uncategorizedInflows : 0,
    revenueAwaitingInputBar: pnl.awaitingInputInflows > 0 ? pnl.awaitingInputInflows : 0,
    revenueAwaitingInputBarInverse: pnl.awaitingInputInflows < 0 ? pnl.awaitingInputInflows : 0,

    expensesBar: pnl.totalExpenses > 0 ? -pnl.totalExpenses : 0,
    expensesBarInverse: pnl.totalExpenses < 0 ? -pnl.totalExpenses : 0,
    expensesUncategorizedBar: uncategorizedOutflows > 0 ? -uncategorizedOutflows : 0,
    expensesUncategorizedBarInverse: uncategorizedOutflows < 0 ? -uncategorizedOutflows : 0,
    expensesAwaitingInputBar: pnl.awaitingInputOutflows > 0 ? -pnl.awaitingInputOutflows : 0,
    expensesAwaitingInputBarInverse: pnl.awaitingInputOutflows < 0 ? -pnl.awaitingInputOutflows : 0,

    loadingBar,
    loadingBarInverse,
  }
}

export const transformPnLData = ({
  data,
  compactView,
  formatMonthName,
}: {
  data: ProfitAndLossSummaryData[]
  compactView: boolean
  formatMonthName: MonthNameFormatFn
}): ChartDataPoint[] => {
  return data.map((pnl, index) => summarizePnL({
    pnl,
    index,
    compactView,
    data,
    formatMonthName,
  }))
}
