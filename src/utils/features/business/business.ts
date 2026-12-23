import { differenceInCalendarMonths, startOfMonth } from 'date-fns'

import { type Business } from '@schemas/features/business/business'

export const getLedgerStartCutoffDate = (business?: Business) => {
  return business?.ledgerStartCutoffAt
}

export const getEarliestDateToBrowse = (business?: Business) => {
  const ledgerStartCutoffDate = getLedgerStartCutoffDate(business)

  if (ledgerStartCutoffDate) {
    return startOfMonth(ledgerStartCutoffDate)
  }

  return
}

export const isDateAllowedToBrowse = (date: Date, business?: Business) => {
  if (!business || !date) {
    return true
  }

  const ledgerStartCutoffDate = getEarliestDateToBrowse(business)

  if (!ledgerStartCutoffDate) {
    return true
  }

  return differenceInCalendarMonths(startOfMonth(date), ledgerStartCutoffDate) >= 0
}
