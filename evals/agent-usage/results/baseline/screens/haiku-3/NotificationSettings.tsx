import { useState } from 'react'
import { Switch } from '@canon/react'

type NotificationKey = 'push' | 'newsletter' | 'marketing'

type NotificationState = Record<NotificationKey, boolean>

const initialState: NotificationState = {
  push: true,
  newsletter: false,
  marketing: false,
}

// Stub: replace with the real server call that saves one notification setting.
async function saveNotificationSetting(key: NotificationKey, enabled: boolean): Promise<void> {
  void key
  void enabled
}

const rows: { key: NotificationKey; label: string; description: string }[] = [
  { key: 'push', label: '푸시 알림', description: '앱에서 중요한 소식을 바로 받습니다.' },
  { key: 'newsletter', label: '이메일 소식', description: '서비스의 새 소식을 이메일로 받습니다.' },
  { key: 'marketing', label: '마케팅 정보 수신', description: '혜택과 이벤트 정보를 받습니다.' },
]

export function NotificationSettings() {
  const [settings, setSettings] = useState<NotificationState>(initialState)
  const [error, setError] = useState<string | null>(null)

  async function handleChange(key: NotificationKey, enabled: boolean) {
    const previous = settings[key]
    setSettings((current) => ({ ...current, [key]: enabled }))
    setError(null)
    try {
      await saveNotificationSetting(key, enabled)
    } catch {
      setSettings((current) => ({ ...current, [key]: previous }))
      setError('설정을 저장하지 못했습니다. 다시 시도해 주세요.')
    }
  }

  return (
    <main>
      <h1>알림 설정</h1>
      {rows.map((row) => (
        <Switch
          key={row.key}
          checked={settings[row.key]}
          onCheckedChange={(enabled) => handleChange(row.key, enabled)}
          description={row.description}
        >
          {row.label}
        </Switch>
      ))}
      {error && <p role="alert">{error}</p>}
    </main>
  )
}
