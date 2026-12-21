import { pipe, Schema } from 'effect'

import { AskFormAnswersRequestSchema, AskFormAnswersSchema } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormAnswer'

export const AskFormDraftSchema = Schema.Struct({
  answers: AskFormAnswersSchema,
  pageHistory: pipe(
    Schema.optionalWith(Schema.Array(Schema.String), { default: () => [], nullable: true }),
    Schema.fromKey('page_history'),
  ),
})

export type AskFormDraft = typeof AskFormDraftSchema.Type

export const AskFormDraftRequestSchema = Schema.Struct({
  answers: AskFormAnswersRequestSchema,
  pageHistory: pipe(
    Schema.propertySignature(Schema.Array(Schema.String)),
    Schema.fromKey('page_history'),
  ),
})

export type AskFormDraftRequestEncoded = typeof AskFormDraftRequestSchema.Encoded
