import { ParseResult, pipe, Schema } from 'effect'

const BusinessFieldsSchema = Schema.Struct({
  id: Schema.UUID,

  legalName: pipe(
    Schema.propertySignature(Schema.NullishOr(Schema.String)),
    Schema.fromKey('legal_name'),
  ),

  isDemo: pipe(
    Schema.propertySignature(Schema.Boolean),
    Schema.fromKey('is_demo'),
  ),
})

/*
 * The API renamed `activation_at` to `ledger_start_cutoff_at`. Fall back to `activation_at`
 * until every environment returns the new key, then decode `ledger_start_cutoff_at` directly.
 */
export const BusinessSchema = Schema.transformOrFail(
  Schema.extend(BusinessFieldsSchema, Schema.Struct({
    ledgerStartCutoffAt: pipe(
      Schema.optional(Schema.Date),
      Schema.fromKey('ledger_start_cutoff_at'),
    ),
    activationAt: pipe(
      Schema.optional(Schema.Date),
      Schema.fromKey('activation_at'),
    ),
  })),
  Schema.typeSchema(Schema.extend(BusinessFieldsSchema, Schema.Struct({
    ledgerStartCutoffAt: Schema.Date,
    activationAt: Schema.Date,
  }))),
  {
    strict: true,
    decode: ({ ledgerStartCutoffAt, activationAt, ...business }, _, ast) => {
      const cutoff = ledgerStartCutoffAt ?? activationAt
      return cutoff
        ? ParseResult.succeed({ ...business, ledgerStartCutoffAt: cutoff, activationAt: cutoff })
        : ParseResult.fail(new ParseResult.Type(ast, business, 'Missing ledger_start_cutoff_at'))
    },
    encode: business => ParseResult.succeed(business),
  },
)

export type Business = Omit<typeof BusinessSchema.Type, 'activationAt'> & {
  /** @deprecated Use ledgerStartCutoffAt. */
  readonly activationAt: Date
}

export const BusinessResponseSchema = Schema.Struct({
  data: BusinessSchema,
})
