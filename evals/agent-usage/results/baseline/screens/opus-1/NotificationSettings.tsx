import { useState } from 'react'
import { Switch } from '@canon/react'
import './screens.css'

type NotificationKey = 'push' | 'email' | 'marketing'
type NotificationPreferences = Record<NotificationKey, boolean>

// Stub: replace with the real API call that persists a single preference.
async function saveNotificationPreference(key: NotificationKey, enabled: boolean): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 300))
  void key
  void enabled
}

const OPTIONS: { key: NotificationKey; label: string; description: string }[] = [
  { key: 'push', label: '푸시 알림', description: '주문, 배송, 메시지 소식을 기기로 바로 받는다.' },
  { key: 'email', label: '이메일 소식', description: '서비스 소식과 공지를 이메일로 받는다.' },
  { key: 'marketing', label: '마케팅 정보 수신', description: '할인, 이벤트, 맞춤 혜택 안내를 받는다.' },
]

export function NotificationSettings() {
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    push: true,
    email: true,
    marketing: false,
  })
  const [error, setError] = useState<string | null>(null)

  async function handleChange(key: NotificationKey, enabled: boolean) {
    const previous = preferences[key]
    // Optimistic update: the switch reflects the change immediately, then rolls back on failure.
    setPreferences((current) => ({ ...current, [key]: enabled }))
    setError(null)
    try {
      await saveNotificationPreference(key, enabled)
    } catch {
      setPreferences((current) => ({ ...current, [key]: previous }))
      setError('설정을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.')
    }
  }

  return (
    <section className="screen" aria-labelledby="notification-settings-title">
      <h2 id="notification-settings-title" className="screen-title">알림 설정</h2>
      {OPTIONS.map((option) => (
        <Switch
          key={option.key}
          name={option.key}
          checked={preferences[option.key]}
          onCheckedChange={(enabled) => void handleChange(option.key, enabled)}
          description={option.description}
        >
          {option.label}
        </Switch>
      ))}
      <p className="screen-message" data-tone="negative" role="alert">{error}</p>
    </section>
  )
}
