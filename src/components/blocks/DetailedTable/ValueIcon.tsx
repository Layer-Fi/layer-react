import { type ColorSelector, type SeriesData, type TypeColorMapping } from '@ui/Chart/seriesTypes'
import { type FallbackFillSelector } from '@blocks/DetailedChart/types'

import './valueIcon.scss'

export const ValueIcon = <T extends SeriesData>({
  item,
  colorSelector,
  fallbackFillSelector,
}: {
  item: T
  colorSelector: ColorSelector<T>
  fallbackFillSelector?: FallbackFillSelector<T>
}) => {
  const fallbackFill = fallbackFillSelector?.(item)
  if (fallbackFill === 'dots') {
    return <UncategorizedValueIcon />
  }
  if (fallbackFill === 'stripes') {
    return <StripesValueIcon />
  }
  return <RegularValueIcon colorMapping={colorSelector(item)} />
}

const UncategorizedValueIcon = () => {
  return (
    <svg viewBox='0 0 12 12' fill='none' xmlns='http://www.w3.org/2000/svg' width='12' height='12'>
      <defs>
        <pattern id='layer-pie-dots-pattern-legend' x='0' y='0' width='3' height='3' patternUnits='userSpaceOnUse'>
          <rect width='1' height='1' opacity={0.76} className='Layer__charts__dots-pattern-legend__dot' />
        </pattern>
      </defs>
      <rect width='12' height='12' id='layer-pie-dots-pattern-bg' rx='2' className='Layer__charts__dots-pattern-legend__bg' />
      <rect x='1' y='1' width='10' height='10' fill='url(#layer-pie-dots-pattern-legend)' />
    </svg>
  )
}

const StripesValueIcon = () => {
  return (
    <svg viewBox='0 0 12 12' fill='none' xmlns='http://www.w3.org/2000/svg' width='12' height='12' aria-hidden='true'>
      <defs>
        <pattern id='layer-pie-stripe-pattern-legend' x='0' y='0' width='4' height='4' patternTransform='rotate(45)' patternUnits='userSpaceOnUse'>
          <rect width='4' height='4' opacity={0.16} className='Layer__ValueIcon__StripeBackground' />
          <line x1='0' y1='0' x2='0' y2='4' strokeWidth='2' className='Layer__ValueIcon__Stripe' />
        </pattern>
      </defs>
      <rect width='12' height='12' rx='2' fill='url(#layer-pie-stripe-pattern-legend)' />
    </svg>
  )
}

const RegularValueIcon = ({ colorMapping }: { colorMapping: TypeColorMapping }) => {
  return (
    <svg
      className='share-icon'
      viewBox='0 0 12 12'
      xmlns='http://www.w3.org/2000/svg'
      aria-hidden='true'
    >
      <rect
        width='12'
        height='12'
        rx='2'
        fill={colorMapping.color}
        fillOpacity={colorMapping.opacity}
      />
    </svg>
  )
}
