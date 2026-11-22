import { useState } from 'react'
import { Switch } from '@canon/react'
import './screens.css'

type NotificationKey = 'push' | 'email' | 'marketing'
type NotificationPreferences = Record<NotificationKey, boolean>

// Stub: replace with the real API call.
async function saveNotificationPreference(key: NotificationKey, enabled: boolean): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 300))
  void key
  void enabled
}

const initialPreferences: NotificationPreferences = {
  push: true,
  email: true,
  marketing: false,
}

export function NotificationSettings() {
  const [preferences, setPreferences] = useState(initialPreferences)
  const [saving, setSaving] = useState<Partial<Record<NotificationKey, boolean>>>({})
  const [error, setError] = useState<string | null>(null)

  async function handleChange(key: NotificationKey, enabled: boolean) {
    const previous = preferences[key]
    setError(null)
    // Apply immediately; Switch is an instant-apply setting.
    setPreferences((current) => ({ ...current, [key]: enabled }))
    setSaving((current) => ({ ...current, [key]: true }))
    try {
      await saveNotificationPreference(key, enabled)
    } catch {
      setPreferences((current) => ({ ...current, [key]: previous }))
      setError('설정을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.')
    } finally {
      setSaving((current) => ({ ...current, [key]: false }))
    }
  }

  return (
    <section className="screen" aria-labelledby="notification-settings-title">
      <h1 id="notification-settings-title" className="screen-title">알림 설정</h1>
      <Switch
        checked={preferences.push}
        onCheckedChange={(checked) => handleChange('push', checked)}
        disabled={saving.push}
        description="주문, 배송 같은 소식을 휴대폰 알림으로 받습니다."
      >
        푸시 알림
      </Switch>
      <Switch
        checked={preferences.email}
        onCheckedChange={(checked) => handleChange('email', checked)}
        disabled={saving.email}
        description="서비스 소식을 이메일로 받습니다."
      >
        이메일 소식
      </Switch>
      <Switch
        checked={preferences.marketing}
        onCheckedChange={(checked) => handleChange('marketing', checked)}
        disabled={saving.marketing}
        description="할인과 이벤트 정보를 받습니다."
      >
        마케팅 정보 수신
      </Switch>
      <p className="screen-status" role="status">{error}</p>
    </section>
  )
}
