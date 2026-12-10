import { pipe, Schema } from 'effect'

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
  templateKey: pipe(
    Schema.propertySignature(Schema.NullishOr(Schema.String)),
    Schema.fromKey('template_key'),
  ),
  variant: createTransformedEnumSchema(Schema.Enums(BannerVariant), BannerVariant, BannerVariant.NEUTRAL),
  title: Schema.String,
  description: Schema.String,
  actions: KnownBannerActionsSchema,
})

/** Each live banner once, keyed by ID, and the banner IDs each placement shows, newest first. */
export const BannersSchema = Schema.Struct({
  banners: Schema.Record({ key: Schema.String, value: BannerSchema }),
  // Keyed by plain strings, so a placement added to the API later doesn't fail older library versions.
  byPlacement: pipe(
    Schema.propertySignature(Schema.Record({ key: Schema.String, value: Schema.Array(Schema.String) })),
    Schema.fromKey('by_placement'),
  ),
})

export type BannerAction = typeof BannerActionSchema.Type
export type Banner = typeof BannerSchema.Type
export type Banners = typeof BannersSchema.Type
