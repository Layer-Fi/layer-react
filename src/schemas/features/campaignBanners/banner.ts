import { Schema } from 'effect'

import { createTransformedEnumSchema } from '@schemas/common/utils'

export enum BannerVariant {
  NEUTRAL = 'NEUTRAL',
  INFO = 'INFO',
  SUCCESS = 'SUCCESS',
  WARNING = 'WARNING',
  ERROR = 'ERROR',
}

export enum BannerActionType {
  Download = 'Download',
  Link = 'Link',
}

const BannerActionSchema = Schema.Struct({
  type: Schema.Enums(BannerActionType),
  label: Schema.String,
  primary: Schema.Boolean,
  url: Schema.String,
})

const UnknownBannerActionSchema = Schema.Struct({
  type: Schema.String,
})

const isKnownBannerAction = Schema.is(BannerActionSchema)

// The api adds action types over time; older library versions drop the ones they can't render.
const KnownBannerActionsSchema = Schema.transform(
  Schema.Array(Schema.Union(BannerActionSchema, UnknownBannerActionSchema)),
  Schema.Array(Schema.typeSchema(BannerActionSchema)),
  {
    strict: true,
    decode: actions => actions.filter(isKnownBannerAction),
    encode: actions => actions,
  },
)

export const BannerSchema = Schema.Struct({
  id: Schema.UUID,
  variant: createTransformedEnumSchema(Schema.Enums(BannerVariant), BannerVariant, BannerVariant.NEUTRAL),
  title: Schema.String,
  description: Schema.String,
  // Plain strings, so a placement added to the API later doesn't fail older library versions.
  placements: Schema.NullishOr(Schema.Array(Schema.String)),
  actions: KnownBannerActionsSchema,
})

export type BannerAction = typeof BannerActionSchema.Type
export type Banner = typeof BannerSchema.Type
