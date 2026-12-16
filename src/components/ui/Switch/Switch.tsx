import { forwardRef } from 'react'
import classNames from 'classnames'
import {
  SwitchButton,
  type SwitchButtonProps,
  SwitchField,
  type SwitchFieldProps,
} from 'react-aria-components/Switch'

import { withRenderProp } from '@components/utility/withRenderProp'

import './switch.scss'

const SWITCH_CLASS_NAME = 'Layer__UI__Switch'

type SwitchProps = Omit<SwitchFieldProps, 'children' | 'className' | 'style'>
  & Pick<SwitchButtonProps, 'children' | 'className' | 'style'>

// Layout attributes such as a form field's `data-inline` style the label that holds the indicator,
// so the button needs them as well as the field.
const pickDataAttributes = (props: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(props).filter(([key]) => key.startsWith('data-')))

export const Switch = forwardRef<
  HTMLLabelElement,
  SwitchProps
>((
  {
    children,
    className,
    style,
    ...props
  },
  ref,
) => (
  <SwitchField {...props}>
    <SwitchButton
      {...pickDataAttributes(props)}
      className={classNames(SWITCH_CLASS_NAME, className)}
      style={style}
      ref={ref}
    >
      {withRenderProp(children, node => (
        <>
          <div slot='indicator' />
          {node}
        </>
      ))}
    </SwitchButton>
  </SwitchField>
))
Switch.displayName = 'Switch'
