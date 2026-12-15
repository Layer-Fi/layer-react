import { Schema } from 'effect'

import { AskFormStepType } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormStep'
import { type AskFormUploadResult, AskFormUploadResultSchema } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormUpload'

import { findUnifiedAskFormTaskInStore } from '@msw/api/businesses/[business-id]/bookkeeping/periods-with-unified-tasks/store'
import { findUnifiedTaskDocuments, saveUnifiedTaskDocuments } from '@msw/api/businesses/[business-id]/unified-tasks/[task-id]/upload/store'
import { apiData } from '@msw/utils/apiResponse'
import { createMockEndpoint } from '@msw/utils/createMockEndpoint'
import { assertRequest, readRequestFiles } from '@msw/utils/request'

const DEFAULT_MAX_TASK_UPLOAD_FILES = 100

const encodeResult = Schema.encodeSync(AskFormUploadResultSchema)

const toResponse = (result: AskFormUploadResult) => apiData(encodeResult(result))

const getTaskMaxFiles = (taskId: string) => {
  const uploadStep = findUnifiedAskFormTaskInStore(taskId)?.form.pages
    .flatMap(({ steps }) => steps)
    .find(step => step.type === AskFormStepType.Upload)
  return uploadStep?.maxFiles ?? DEFAULT_MAX_TASK_UPLOAD_FILES
}

export const post = createMockEndpoint<AskFormUploadResult, ReturnType<typeof toResponse>>({
  method: 'post',
  path: '*/v1/businesses/:businessId/unified-tasks/:taskId/upload',
  resolve: async ({ override, request, params }) => {
    if (override) return toResponse(override)

    const taskId = String(params.taskId)
    const maxFiles = getTaskMaxFiles(taskId)
    const existing = findUnifiedTaskDocuments(taskId)
    const files = await readRequestFiles(request)
    assertRequest(existing.length + files.length <= maxFiles, `Too many files uploaded. Only ${maxFiles} allowed`)

    const documents = files.map(file => ({ id: crypto.randomUUID(), fileName: file.name }))
    saveUnifiedTaskDocuments(taskId, [...existing, ...documents])

    return toResponse({ documents })
  },
})
