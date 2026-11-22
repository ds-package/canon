export type BadgeStatus = 'informative' | 'positive' | 'notice' | 'negative'

const BADGE_STATUSES: readonly BadgeStatus[] = ['informative', 'positive', 'notice', 'negative']

export interface BadgeProps {
  children: string
  // The common contract has no settled default status, so callers must choose one.
  status: BadgeStatus
}

export function Badge({ children, status }: BadgeProps) {
  if (typeof children !== 'string' || !children.trim()) {
    throw new Error('Badge requires visible text')
  }
  if (!BADGE_STATUSES.includes(status)) {
    throw new Error('Badge requires a status of informative, positive, notice, or negative')
  }

  return (
    <span className="canon-badge" data-status={status}>
      {children}
    </span>
  )
}
