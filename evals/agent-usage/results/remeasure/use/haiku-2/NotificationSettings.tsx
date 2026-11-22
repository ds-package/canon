import { useState } from 'react'
import { Switch } from '@canon/react'
import './screens.css'

type NotificationKey = 'push' | 'email' | 'marketing'

type NotificationPreferences = Record<NotificationKey, boolean>

const DEFAULT_PREFERENCES: NotificationPreferences = {
  push: true,
  email: false,
  marketing: false,
}

const ITEMS: { key: NotificationKey; label: string }[] = [
  { key: 'push', label: '푸시 알림' },
  { key: 'email', label: '이메일 소식' },
  { key: 'marketing', label: '마케팅 정보 수신' },
]

// 서버 호출 stub이다. 실제 저장 API가 생기면 이 함수만 바꾼다.
async function saveNotificationPreference(key: NotificationKey, enabled: boolean): Promise<void> {
  void key
  void enabled
}

export function NotificationSettings() {
  const [preferences, setPreferences] = useState<NotificationPreferences>(DEFAULT_PREFERENCES)
  const [saveError, setSaveError] = useState<string | null>(null)

  async function handleChange(key: NotificationKey, enabled: boolean) {
    const previous = preferences
    setPreferences({ ...preferences, [key]: enabled })
    setSaveError(null)
    try {
      await saveNotificationPreference(key, enabled)
    } catch {
      setPreferences(previous)
      setSaveError('설정을 저장하지 못했습니다. 다시 시도해 주세요.')
    }
  }

  return (
    <section className="screen">
      <h1>알림 설정</h1>
      {ITEMS.map((item) => (
        <Switch
          key={item.key}
          checked={preferences[item.key]}
          onCheckedChange={(enabled) => handleChange(item.key, enabled)}
        >
          {item.label}
        </Switch>
      ))}
      {saveError && <p role="alert">{saveError}</p>}
    </section>
  )
}
