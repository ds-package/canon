import { Children, Fragment, isValidElement, type ElementType, type ReactNode } from 'react'

export function unwrapFragments(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? unwrapFragments(child.props.children)
      : [child],
  )
}

export function getOptionValues(children: ReactNode, option: ElementType, errorMessage: string): string[] {
  return unwrapFragments(children).flatMap((child) => {
    if (!isValidElement<{ value?: unknown }>(child) || child.type !== option) {
      throw new Error(errorMessage)
    }
    return typeof child.props.value === 'string' ? [child.props.value] : []
  })
}
