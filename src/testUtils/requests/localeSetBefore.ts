import { findLastIndex } from 'lodash-es'
import { type Mock, type MockInstance } from 'vitest'

/**
 * The locale passed to the last `setLocaleHeader` call before `request` first ran. The header is
 * shared, so other queries the test provider mounts set it too; this reads only the request's own.
 */
export function localeSetBefore(setLocaleHeader: MockInstance, request: Mock): unknown {
  const requestOrder = request.mock.invocationCallOrder[0]
  if (requestOrder === undefined) throw new Error('The request never ran')

  const lastBefore = findLastIndex(setLocaleHeader.mock.invocationCallOrder, order => order < requestOrder)
  return setLocaleHeader.mock.calls[lastBefore]?.[0]
}
