export interface BadgeProps {
  children: string
}

export function Badge({ children }: BadgeProps) {
  if (typeof children !== 'string' || !children.trim()) {
    throw new Error('Badge requires a non-empty text child')
  }

  return <span className="canon-badge">{children}</span>
}
