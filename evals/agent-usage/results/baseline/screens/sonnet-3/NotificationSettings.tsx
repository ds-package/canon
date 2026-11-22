import { useState } from 'react'
import { Switch } from '@canon/react'

type SettingKey = 'push' | 'emailNews' | 'marketing'

// stub: persists one setting on the server.
async function saveNotificationSetting(key: SettingKey, enabled: boolean): Promise<void> {
  void key
  void enabled
  await new Promise((resolve) => setTimeout(resolve, 300))
}

const ITEMS: { key: SettingKey; label: string; description: string }[] = [
  { key: 'push', label: '푸시 알림', description: '기기로 알림을 보냅니다.' },
  { key: 'emailNews', label: '이메일 소식', description: '새 소식을 이메일로 받습니다.' },
  { key: 'marketing', label: '마케팅 정보 수신', description: '혜택과 이벤트 안내를 받습니다.' },
]

export function NotificationSettings() {
  const [values, setValues] = useState<Record<SettingKey, boolean>>({
    push: false,
    emailNews: false,
    marketing: false,
  })
  const [saving, setSaving] = useState<Partial<Record<SettingKey, boolean>>>({})
  const [error, setError] = useState<string | null>(null)

  async function change(key: SettingKey, enabled: boolean) {
    setError(null)
    setValues((prev) => ({ ...prev, [key]: enabled }))
    setSaving((prev) => ({ ...prev, [key]: true }))
    try {
      await saveNotificationSetting(key, enabled)
    } catch {
      // roll back to the previous value when saving fails
      setValues((prev) => ({ ...prev, [key]: !enabled }))
      setError('설정을 저장하지 못했습니다. 다시 시도해 주세요.')
    } finally {
      setSaving((prev) => ({ ...prev, [key]: false }))
    }
  }

  return (
    <section>
      <h1>알림 설정</h1>
      {ITEMS.map((item) => (
        <Switch
          key={item.key}
          description={item.description}
          checked={values[item.key]}
          disabled={saving[item.key]}
          onCheckedChange={(enabled) => void change(item.key, enabled)}
        >
          {item.label}
        </Switch>
      ))}
      {error && <p role="alert">{error}</p>}
    </section>
  )
}
