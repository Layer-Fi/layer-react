import { type SWRConfiguration } from 'swr'

import type { EnumWithUnknownValues } from '@internal-types/utility/enumWithUnknownValues'
import { UnwrappedDataResponseSchema } from '@schemas/common/utils'
import {
  type BookkeepingPeriod,
  BookkeepingPeriodScale,
  BookkeepingPeriodsSchema,
  BookkeepingPeriodStatus,
} from '@schemas/features/bookkeeping/bookkeepingPeriods'
import { type BusinessTask } from '@schemas/features/bookkeeping/businessTask'
import { UNIFIED_ASK_FORM_VERSION } from '@schemas/features/bookkeeping/businessTasks/unifiedAskFormTask'
import { isActiveOrPausedBookkeepingStatus } from '@utils/features/bookkeeping/bookkeepingStatusFilters'
import { getUnifiedAskFormTasks } from '@utils/features/bookkeeping/bookkeepingTasksFilters'
import { isActiveBookkeepingPeriod } from '@utils/features/bookkeeping/periods'
import { getWithQuery } from '@utils/shared/api/getWithQuery'
import { createQueryHook } from '@hooks/utils/swr/createQueryHook'
import { createResourceGlobalCacheActions } from '@hooks/utils/swr/createResourceGlobalCacheActions'
import {
  BOOKKEEPING_TAG_KEY,
  useGetBookkeepingStatus,
} from '@api/businesses/[business-id]/bookkeeping/status/get'

const BOOKKEEPING_PERIOD_STATUSES: string[] = Object.values(BookkeepingPeriodStatus)

type RawBookkeepingPeriodStatus = EnumWithUnknownValues<BookkeepingPeriodStatus>

function isBookkeepingPeriodStatus(status: RawBookkeepingPeriodStatus): status is BookkeepingPeriodStatus {
  return BOOKKEEPING_PERIOD_STATUSES.includes(status)
}

function constrainToKnownBookkeepingPeriodStatus(status: RawBookkeepingPeriodStatus): BookkeepingPeriodStatus {
  if (isBookkeepingPeriodStatus(status)) {
    return status
  }

  return BookkeepingPeriodStatus.BOOKKEEPING_NOT_ACTIVE
}

const BookkeepingPeriodsResponseSchema = UnwrappedDataResponseSchema(BookkeepingPeriodsSchema)

type GetBookkeepingPeriodsParams = {
  businessId: string
  formVersion?: number
  scale?: string
}

const REQUESTED_PERIOD_SCALES = [BookkeepingPeriodScale.MONTHLY, BookkeepingPeriodScale.ANNUAL].join(',')

const getBookkeepingPeriods = getWithQuery<
  typeof BookkeepingPeriodsResponseSchema.Encoded,
  GetBookkeepingPeriodsParams
>(
  ['businessId'],
  ({ businessId }) => `/v1/businesses/${businessId}/bookkeeping/periods-with-unified-tasks`,
)

export const BOOKKEEPING_PERIODS_TAG_KEY = '#bookkeeping-periods'

export const useBookkeepingPeriodsGlobalCacheActions =
  createResourceGlobalCacheActions<ReadonlyArray<BookkeepingPeriod>>(BOOKKEEPING_PERIODS_TAG_KEY)

export const replaceTaskInPeriods = (updatedTask: BusinessTask) =>
  (periods?: ReadonlyArray<BookkeepingPeriod>) =>
    periods?.map(period => ({
      ...period,
      tasks: getUnifiedAskFormTasks(period.tasks.map(task => task.id === updatedTask.id ? updatedTask : task)),
    }))

const useBookkeepingPeriodsQuery = createQueryHook({
  tags: [BOOKKEEPING_TAG_KEY, BOOKKEEPING_PERIODS_TAG_KEY],
  request: getBookkeepingPeriods,
  schema: BookkeepingPeriodsResponseSchema,
  // This route requires `form_version`; plain `/periods` ignores it and serves legacy tasks.
  keyDefaults: { formVersion: UNIFIED_ASK_FORM_VERSION, scale: REQUESTED_PERIOD_SCALES },
  select: ({ periods }) =>
    periods
      .map(period => ({
        ...period,
        status: constrainToKnownBookkeepingPeriodStatus(period.status),
        tasks: getUnifiedAskFormTasks(period.tasks),
      }))
      .filter(period => isActiveBookkeepingPeriod(period)),
})

type UseGetBookkeepingPeriodsOptions = {
  swrOptions?: SWRConfiguration<ReadonlyArray<BookkeepingPeriod>>
}

export function useGetBookkeepingPeriods({ swrOptions }: UseGetBookkeepingPeriodsOptions = {}) {
  const { data, isLoading: isLoadingBookkeepingStatus } = useGetBookkeepingStatus()
  const isActiveOrPaused = data ? isActiveOrPausedBookkeepingStatus(data.status) : false

  const queryResult = useBookkeepingPeriodsQuery({ isEnabled: isActiveOrPaused, swrOptions })

  return new Proxy(queryResult, {
    get(target, prop) {
      if (prop === 'isLoading') {
        return isLoadingBookkeepingStatus || target.isLoading
      }

      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return Reflect.get(target, prop)
    },
  })
}
