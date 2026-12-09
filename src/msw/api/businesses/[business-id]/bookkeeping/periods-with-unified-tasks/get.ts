import { Schema } from 'effect'

import { type BookkeepingPeriod, BookkeepingPeriodScale, BookkeepingPeriodsSchema } from '@schemas/features/bookkeeping/bookkeepingPeriods'

import { bookkeepingPeriodStore } from '@msw/api/businesses/[business-id]/bookkeeping/periods-with-unified-tasks/store'
import { apiData } from '@msw/utils/apiResponse'
import { createMockEndpoint } from '@msw/utils/createMockEndpoint'

const encodePeriods = Schema.encodeSync(BookkeepingPeriodsSchema)

const toResponse = (periods: readonly BookkeepingPeriod[]) => apiData(encodePeriods({ periods }))

// Mirrors the API: `scale` is a comma list and defaults to MONTHLY.
const filterByScale = (periods: readonly BookkeepingPeriod[], request: Request) => {
  const requested = new URL(request.url).searchParams.get('scale')
  const scales = (requested || BookkeepingPeriodScale.MONTHLY).split(',')

  return periods.filter(period => scales.includes(period.scale ?? BookkeepingPeriodScale.MONTHLY))
}

export const get = createMockEndpoint<readonly BookkeepingPeriod[], ReturnType<typeof toResponse>>({
  method: 'get',
  path: '*/v1/businesses/:businessId/bookkeeping/periods-with-unified-tasks',
  resolve: ({ override: periods = bookkeepingPeriodStore.all(), request }) => toResponse(filterByScale(periods, request)),
})
