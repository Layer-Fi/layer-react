import { pipe, Schema } from 'effect'

import { createOpenEnumSchema } from '@schemas/common/utils'
import { BaseBusinessTaskSchema } from '@schemas/features/bookkeeping/businessTasks/baseBusinessTask'
import { AskFormSchema } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askForm'
import { AskFormAnswersSchema } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormAnswer'
import { AskFormDraftSchema } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormDraft'

export const UNIFIED_ASK_FORM_TASK_TYPE = 'UNIFIED_ASK_FORM'

/**
 * The `form_version` this client renders. The schemas in this folder describe exactly this version:
 * bump it only together with the schema changes for the new version. The API must not send a
 * client at this version any kind or enum value outside these schemas; such a task is hidden.
 */
export const UNIFIED_ASK_FORM_VERSION = 2

export enum AskFormResolutionKind {
  ResolvedByTask = 'RESOLVED_BY_TASK',
}

const AskFormTransactionSchema = Schema.Struct({
  id: Schema.String,
  date: Schema.Date,
  /** Signed cents: negative is money out. */
  amount: Schema.Number,
  description: Schema.NullishOr(Schema.String),
  accountName: pipe(
    Schema.propertySignature(Schema.NullishOr(Schema.String)),
    Schema.fromKey('account_name'),
  ),
  accountMask: pipe(
    Schema.propertySignature(Schema.NullishOr(Schema.String)),
    Schema.fromKey('account_mask'),
  ),
})

export type AskFormTransaction = typeof AskFormTransactionSchema.Type

const AskFormResolutionSchema = Schema.Struct({
  kind: createOpenEnumSchema(AskFormResolutionKind),
  taskId: pipe(
    Schema.propertySignature(Schema.String),
    Schema.fromKey('task_id'),
  ),
})

const AskFormDiscoveredAccountSchema = Schema.Struct({
  id: Schema.String,
  connectionMatchPending: pipe(
    Schema.propertySignature(Schema.Boolean),
    Schema.fromKey('connection_match_pending'),
  ),
})

export const UnifiedAskFormTaskSchema = Schema.extend(
  BaseBusinessTaskSchema,
  Schema.Struct({
    taskType: pipe(
      Schema.propertySignature(Schema.Literal(UNIFIED_ASK_FORM_TASK_TYPE)),
      Schema.fromKey('task_type'),
    ),
    subtitle: Schema.optionalWith(Schema.String, { nullable: true }),
    transactions: Schema.optionalWith(Schema.Array(AskFormTransactionSchema), {
      default: () => [],
      nullable: true,
    }),
    form: AskFormSchema,
    answers: Schema.NullishOr(AskFormAnswersSchema),
    draft: Schema.optionalWith(AskFormDraftSchema, { nullable: true }),
    answerSummary: pipe(
      Schema.propertySignature(Schema.NullishOr(Schema.String)),
      Schema.fromKey('answer_summary'),
    ),
    resolution: Schema.NullishOr(AskFormResolutionSchema),
    discoveredAccount: pipe(
      Schema.propertySignature(Schema.NullishOr(AskFormDiscoveredAccountSchema)),
      Schema.fromKey('discovered_account'),
    ),
  }),
)

export type UnifiedAskFormTask = typeof UnifiedAskFormTaskSchema.Type
export type UnifiedAskFormTaskEncoded = typeof UnifiedAskFormTaskSchema.Encoded
