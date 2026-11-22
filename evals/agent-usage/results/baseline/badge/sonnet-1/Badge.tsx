export type BadgeStatus = 'informative' | 'positive' | 'notice' | 'negative'

export interface BadgeProps {
  children: string
  status?: BadgeStatus
}

const STATUSES: readonly BadgeStatus[] = ['informative', 'positive', 'notice', 'negative']

export function Badge({ children, status }: BadgeProps) {
  if (typeof children !== 'string' || !children.trim()) {
    throw new Error('Badge requires a visible label')
  }
  if (status !== undefined && !STATUSES.includes(status)) {
    throw new Error('Badge status must be informative, positive, notice, or negative')
  }

  return (
    <span className="canon-badge" data-status={status}>
      {children}
    </span>
  )
}
