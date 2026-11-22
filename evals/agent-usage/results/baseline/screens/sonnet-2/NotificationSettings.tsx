import { useState } from 'react'
import { Switch } from '@canon/react'
import './screens.css'

type SettingKey = 'push' | 'email' | 'marketing'

type Settings = Record<SettingKey, boolean>

// stub: replace with the real settings API call.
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
  const [settings, setSettings] = useState<Settings>({ push: false, email: false, marketing: false })
  const [failed, setFailed] = useState<SettingKey | null>(null)

  async function change(key: SettingKey, enabled: boolean) {
    setFailed(null)
    setSettings((prev) => ({ ...prev, [key]: enabled }))
    try {
      await saveNotificationSetting(key, enabled)
    } catch {
      // Roll back so the UI matches what the server has.
      setSettings((prev) => ({ ...prev, [key]: !enabled }))
      setFailed(key)
    }
  }

  return (
    <section className="screen" aria-labelledby="notification-settings-title">
      <h1 id="notification-settings-title">알림 설정</h1>
      {items.map(({ key, label }) => (
        <Switch key={key} checked={settings[key]} onCheckedChange={(next) => void change(key, next)}>
          {label}
        </Switch>
      ))}
      {failed && (
        <p role="alert" className="screen-error">
          저장하지 못했습니다. 다시 시도해 주세요.
        </p>
      )}
    </section>
  )
}
