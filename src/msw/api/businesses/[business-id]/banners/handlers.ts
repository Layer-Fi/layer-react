import { type RequestHandler } from 'msw'

import { post as postDismissBanner } from '@msw/api/businesses/[business-id]/banners/[banner-id]/dismiss/post'
import { get as getBanners } from '@msw/api/businesses/[business-id]/banners/get'

export const bannersHandlers: RequestHandler[] = [
  getBanners.handler,
  postDismissBanner.handler,
]
