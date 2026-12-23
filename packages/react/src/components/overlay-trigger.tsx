import { cloneElement, isValidElement, type ComponentProps, type ReactElement } from 'react'
import { Pressable } from 'react-aria-components'
import { Button, IconButton } from './button/Button'

export type OverlayTriggerElement =
  | ReactElement<ComponentProps<'button'>, 'button'>
  | ReactElement<ComponentProps<typeof Button>, typeof Button>
  | ReactElement<ComponentProps<typeof IconButton>, typeof IconButton>

export type OverlayOpenState =
  | { open: boolean; defaultOpen?: never; onOpenChange: (open: boolean) => void }
  | { open?: never; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void }

export function validateOverlayOpenState(name: string, { open, defaultOpen, onOpenChange }: OverlayOpenState) {
  if (open !== undefined && defaultOpen !== undefined) {
    throw new Error(`${name} cannot use open and defaultOpen together`)
  }
  if (open !== undefined && typeof onOpenChange !== 'function') {
    throw new Error(`Controlled ${name} requires onOpenChange`)
  }
}

export function renderOverlayTrigger(trigger: OverlayTriggerElement) {
  const type: unknown = isValidElement(trigger) ? trigger.type : undefined
  if (type === Button || type === IconButton) return trigger
  if (type !== 'button') {
    throw new Error('Overlay trigger requires a native button, Canon Button, or Canon IconButton')
  }
  return (
    <Pressable>
      {cloneElement(trigger, { type: trigger.props.type ?? 'button' }) as ComponentProps<typeof Pressable>['children']}
    </Pressable>
  )
}
