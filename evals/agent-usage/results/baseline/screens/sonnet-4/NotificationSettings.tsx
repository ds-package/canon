import { useRef, useState } from 'react'
import { Switch } from '@canon/react'

type SettingKey = 'push' | 'email' | 'marketing'
type Settings = Record<SettingKey, boolean>

const items: { key: SettingKey; label: string; description: string }[] = [
  { key: 'push', label: '푸시 알림', description: '주문과 배송 소식을 기기로 알려 드려요.' },
  { key: 'email', label: '이메일 소식', description: '새 소식을 이메일로 받아 봐요.' },
  { key: 'marketing', label: '마케팅 정보 수신', description: '혜택과 이벤트 정보를 받아 봐요.' },
]

// Stub: replace with the real settings API call.
async function saveNotificationSetting(key: SettingKey, enabled: boolean): Promise<void> {
  void key
  void enabled
  await new Promise((resolve) => setTimeout(resolve, 300))
}

export function NotificationSettings() {
  const [settings, setSettings] = useState<Settings>({ push: true, email: true, marketing: false })
  const [error, setError] = useState<string | null>(null)
  // Latest request per setting, so a stale failure never overwrites a newer choice.
  const latest = useRef<Record<SettingKey, number>>({ push: 0, email: 0, marketing: 0 })

  async function handleChange(key: SettingKey, enabled: boolean) {
    const requestId = ++latest.current[key]
    setError(null)
    setSettings((prev) => ({ ...prev, [key]: enabled }))
    try {
      await saveNotificationSetting(key, enabled)
    } catch {
      if (latest.current[key] !== requestId) return
      setSettings((prev) => ({ ...prev, [key]: !enabled }))
      setError('설정을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.')
    }
  }

  return (
    <section aria-labelledby="notification-settings-title">
      <h1 id="notification-settings-title">알림 설정</h1>
      {items.map(({ key, label, description }) => (
        <Switch
          key={key}
          checked={settings[key]}
          onCheckedChange={(enabled) => void handleChange(key, enabled)}
          description={description}
        >
          {label}
        </Switch>
      ))}
      {error && <p role="alert">{error}</p>}
    </section>
  )
}
