import { Schema } from 'effect'

// The path is requested with the user's token, so only a relative Layer API path is accepted.
export const ApiRequestPathSchema = Schema.String.pipe(Schema.pattern(/^\/v1\/[^?#]*$/))
