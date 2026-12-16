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

type SwitchFieldStateProps = Pick<SwitchFieldProps,
  | 'id'
  | 'name'
  | 'value'
  | 'isSelected'
  | 'defaultSelected'
  | 'onChange'
  | 'isDisabled'
  | 'isReadOnly'
  | 'isInvalid'
  | 'isRequired'
  | 'autoFocus'
  | 'onFocus'
  | 'onBlur'
  | 'inputRef'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-describedby'
>

type SwitchProps = SwitchFieldStateProps & Omit<SwitchButtonProps, keyof SwitchFieldStateProps>

export const Switch = forwardRef<
  HTMLLabelElement,
  SwitchProps
>((
  {
    id,
    name,
    value,
    isSelected,
    defaultSelected,
    onChange,
    isDisabled,
    isReadOnly,
    isInvalid,
    isRequired,
    autoFocus,
    onFocus,
    onBlur,
    inputRef,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    children,
    className,
    ...buttonProps
  },
  ref,
) => (
  <SwitchField
    id={id}
    name={name}
    value={value}
    isSelected={isSelected}
    defaultSelected={defaultSelected}
    onChange={onChange}
    isDisabled={isDisabled}
    isReadOnly={isReadOnly}
    isInvalid={isInvalid}
    isRequired={isRequired}
    autoFocus={autoFocus}
    onFocus={onFocus}
    onBlur={onBlur}
    inputRef={inputRef}
    aria-label={ariaLabel}
    aria-labelledby={ariaLabelledBy}
    aria-describedby={ariaDescribedBy}
  >
    <SwitchButton
      {...buttonProps}
      className={classNames(SWITCH_CLASS_NAME, className)}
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
