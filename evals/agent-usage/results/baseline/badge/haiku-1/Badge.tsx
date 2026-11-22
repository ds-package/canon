export type BadgeStatus = 'informative' | 'positive' | 'notice' | 'negative'

export interface BadgeProps {
  children: string
  status?: BadgeStatus
}

export function Badge({ children, status = 'informative' }: BadgeProps) {
  if (typeof children !== 'string' || !children.trim()) {
    throw new Error('Badge requires non-empty text children')
  }

  return (
    <span className="canon-badge" data-status={status}>
      {children}
    </span>
  )
}
