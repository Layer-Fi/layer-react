import { pipe, Schema } from 'effect'

import { createOpenEnumSchema } from '@schemas/common/utils'
import { AskFormNextSchema } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormNext'
import { AskFormDocumentSchema } from '@schemas/features/bookkeeping/businessTasks/unifiedAskForm/askFormUpload'

export enum AskFormStepType {
  Choice = 'CHOICE',
  Search = 'SEARCH',
  SearchWithFreeform = 'SEARCH_WITH_FREEFORM',
  Category = 'CATEGORY',
  Text = 'TEXT',
  Action = 'ACTION',
  Upload = 'UPLOAD',
  Checklist = 'CHECKLIST',
}

export enum AskFormSearchEntity {
  Category = 'CATEGORY',
  Vendor = 'VENDOR',
  Customer = 'CUSTOMER',
}

export enum AskFormCategoryScope {
  Task = 'TASK',
  EachTransaction = 'EACH_TRANSACTION',
}

export enum AskFormAction {
  ConnectAccount = 'CONNECT_ACCOUNT',
}

export enum AskFormChecklistRequirement {
  All = 'ALL',
  AtLeastOne = 'AT_LEAST_ONE',
  Items = 'ITEMS',
  None = 'NONE',
}

// Passed unchanged to GET /search, which accepts any entity the API puts in a form.
const AskFormSearchEntitySchema = createOpenEnumSchema(AskFormSearchEntity)

const AskFormActionSchema = Schema.Enums(AskFormAction)

const AskFormCategoryScopeSchema = Schema.Enums(AskFormCategoryScope)

const AskFormChecklistRequirementSchema = Schema.Enums(AskFormChecklistRequirement)

const optionalBoolean = Schema.optionalWith(Schema.Boolean, { default: () => false, nullable: true })

const optionalTrueBoolean = Schema.optionalWith(Schema.Boolean, { default: () => true, nullable: true })

const AskFormChecklistItemSchema = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  required: optionalBoolean,
})

export type AskFormChecklistItem = typeof AskFormChecklistItemSchema.Type

const createStepSchema = <Option extends Schema.Schema.Any, Identity extends Schema.Struct.Fields>(
  optionSchema: Option,
  identity: Identity,
) => {
  const options = Schema.optionalWith(Schema.Array(optionSchema), { default: () => [], nullable: true })
  const prompt = Schema.NullishOr(Schema.String)
  const placeholder = Schema.NullishOr(Schema.String)

  return Schema.Union(
    Schema.Struct({
      ...identity,
      type: Schema.Literal(AskFormStepType.Choice),
      prompt,
      options,
      autoAdvance: pipe(optionalBoolean, Schema.fromKey('auto_advance')),
    }),
    Schema.Struct({
      ...identity,
      type: Schema.Literal(AskFormStepType.Search, AskFormStepType.SearchWithFreeform),
      prompt,
      entity: AskFormSearchEntitySchema,
      options,
      placeholder,
    }),
    Schema.Struct({
      ...identity,
      type: Schema.Literal(AskFormStepType.Category),
      prompt,
      options,
      search: optionalBoolean,
      scope: Schema.optionalWith(AskFormCategoryScopeSchema, { default: () => AskFormCategoryScope.Task, nullable: true }),
    }),
    Schema.Struct({
      ...identity,
      type: Schema.Literal(AskFormStepType.Text),
      prompt,
      placeholder,
      multiline: optionalBoolean,
      inputType: pipe(Schema.optionalWith(Schema.Literal('TEXT', 'CURRENCY', 'DATE'), { nullable: true }), Schema.fromKey('input_type')),
      required: optionalTrueBoolean,
    }),
    Schema.Struct({
      ...identity,
      type: Schema.Literal(AskFormStepType.Action),
      prompt,
      action: AskFormActionSchema,
    }),
    Schema.Struct({
      ...identity,
      type: Schema.Literal(AskFormStepType.Upload),
      prompt,
      accept: Schema.optionalWith(Schema.Array(Schema.String), { default: () => [], nullable: true }),
      multiple: optionalBoolean,
      maxFiles: pipe(Schema.optional(Schema.NullishOr(Schema.Number)), Schema.fromKey('max_files')),
      documents: Schema.optionalWith(Schema.Array(AskFormDocumentSchema), { default: () => [], nullable: true }),
      required: optionalTrueBoolean,
    }),
    Schema.Struct({
      ...identity,
      type: Schema.Literal(AskFormStepType.Checklist),
      prompt,
      items: Schema.NonEmptyArray(AskFormChecklistItemSchema),
      require: AskFormChecklistRequirementSchema,
    }),
  )
}

const AskFormFollowUpOptionSchema = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
})

export const AskFormFollowUpSchema = createStepSchema(AskFormFollowUpOptionSchema, {})

export type AskFormFollowUp = typeof AskFormFollowUpSchema.Type

export const AskFormOptionSchema = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  next: Schema.optional(Schema.NullishOr(AskFormNextSchema)),
  followUp: pipe(
    Schema.optional(Schema.NullishOr(AskFormFollowUpSchema)),
    Schema.fromKey('follow_up'),
  ),
})

export type AskFormOption = typeof AskFormOptionSchema.Type

export const AskFormStepSchema = createStepSchema(AskFormOptionSchema, {
  id: Schema.String,
  /** `false` shows the answer without letting the customer change it; a follow-up follows its step. */
  editable: optionalTrueBoolean,
})

export type AskFormStep = typeof AskFormStepSchema.Type
export type AskFormStepEncoded = typeof AskFormStepSchema.Encoded
