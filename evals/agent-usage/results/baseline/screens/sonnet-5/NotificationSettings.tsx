import { useState } from 'react'
import { Switch } from '@canon/react'

type SettingKey = 'push' | 'email' | 'marketing'
type Settings = Record<SettingKey, boolean>

// Stub: replace with the real settings API call.
async function saveNotificationSetting(key: SettingKey, enabled: boolean): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 300))
  void key
  void enabled
}

const items: { key: SettingKey; label: string }[] = [
  { key: 'push', label: '푸시 알림' },
  { key: 'email', label: '이메일 소식' },
  { key: 'marketing', label: '마케팅 정보 수신' },
]

export function NotificationSettings() {
  const [settings, setSettings] = useState<Settings>({ push: true, email: true, marketing: false })
  const [error, setError] = useState<string | null>(null)

  async function change(key: SettingKey, enabled: boolean) {
    setError(null)
    setSettings((prev) => ({ ...prev, [key]: enabled }))
    try {
      await saveNotificationSetting(key, enabled)
    } catch {
      // Roll back so the UI matches the server state.
      setSettings((prev) => ({ ...prev, [key]: !enabled }))
      setError('설정을 저장하지 못했어요. 다시 시도해 주세요.')
    }
  }

  return (
    <section aria-labelledby="notification-settings-title">
      <h1 id="notification-settings-title">알림 설정</h1>
      {items.map(({ key, label }) => (
        <Switch key={key} checked={settings[key]} onCheckedChange={(next) => change(key, next)}>
          {label}
        </Switch>
      ))}
      {error && <p role="alert">{error}</p>}
    </section>
  )
}
