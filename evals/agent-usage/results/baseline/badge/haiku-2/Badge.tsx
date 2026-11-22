export type BadgeStatus = 'informative' | 'positive' | 'notice' | 'negative'

export interface BadgeProps {
  children: string
  status?: BadgeStatus
}

const BADGE_STATUSES: readonly BadgeStatus[] = ['informative', 'positive', 'notice', 'negative']

export function Badge({ children, status = 'informative' }: BadgeProps) {
  if (typeof children !== 'string' || !children.trim()) {
    throw new Error('Badge requires a non-empty string children')
  }

  if (!BADGE_STATUSES.includes(status)) {
    throw new Error('Badge status must be informative, positive, notice, or negative')
  }

  return (
    <span className="canon-badge" data-status={status}>
      {children}
    </span>
  )
}
