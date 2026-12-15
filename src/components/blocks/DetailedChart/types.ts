import { type SeriesData } from '@ui/Chart/seriesTypes'

export type FallbackFill = 'dots' | 'stripes'

export type FallbackFillSelector<T extends SeriesData> = (item: T) => FallbackFill | undefined
