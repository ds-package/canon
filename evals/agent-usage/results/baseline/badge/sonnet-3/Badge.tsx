export type BadgeStatus = 'informative' | 'positive' | 'notice' | 'negative'

export interface BadgeProps {
  children: string
  status?: BadgeStatus
}

const statuses: readonly BadgeStatus[] = ['informative', 'positive', 'notice', 'negative']

export function Badge({ children, status = 'informative' }: BadgeProps) {
  if (typeof children !== 'string' || !children.trim()) {
    throw new Error('Badge requires visible text')
  }
  if (!statuses.includes(status)) {
    throw new Error('Badge status must be informative, positive, notice, or negative')
  }

  return (
    <span className="canon-badge" data-status={status}>
      {children}
    </span>
  )
}
