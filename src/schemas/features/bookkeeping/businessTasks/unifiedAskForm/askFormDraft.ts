import { pipe, Schema } from 'effect'

import { AskFormAnswersRequestSchema, AskFormAnswersSchema } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormAnswer'

const pageHistory = pipe(
  Schema.propertySignature(Schema.Array(Schema.String)),
  Schema.fromKey('page_history'),
)

export const AskFormDraftSchema = Schema.Struct({
  answers: AskFormAnswersSchema,
  pageHistory,
})

export type AskFormDraft = typeof AskFormDraftSchema.Type

export const AskFormDraftRequestSchema = Schema.Struct({
  answers: AskFormAnswersRequestSchema,
  pageHistory,
})

export type AskFormDraftRequestEncoded = typeof AskFormDraftRequestSchema.Encoded
