import { useState } from 'react'
import { Switch } from '@canon/react'

type NotificationKey = 'push' | 'newsletter' | 'marketing'
type NotificationSettingsValue = Record<NotificationKey, boolean>

const items: { key: NotificationKey; label: string }[] = [
  { key: 'push', label: '푸시 알림' },
  { key: 'newsletter', label: '이메일 소식' },
  { key: 'marketing', label: '마케팅 정보 수신' },
]

// stub: 서버 저장 API가 아직 없다. 실패하면 reject한다고 가정한다.
async function saveNotificationSettings(_settings: NotificationSettingsValue): Promise<void> {}

// stub: 서버에서 현재 설정을 읽는 API가 아직 없다. 기본값으로 시작한다.
const initialSettings: NotificationSettingsValue = {
  push: true,
  newsletter: false,
  marketing: false,
}

export function NotificationSettings() {
  const [settings, setSettings] = useState<NotificationSettingsValue>(initialSettings)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleChange(key: NotificationKey, checked: boolean) {
    const previous = settings
    const next = { ...settings, [key]: checked }
    setSettings(next)
    setErrorMessage(null)
    try {
      await saveNotificationSettings(next)
    } catch {
      setSettings(previous)
      setErrorMessage('설정을 저장하지 못했어요. 다시 시도해 주세요.')
    }
  }

  return (
    <section aria-labelledby="notification-settings-title">
      <h1 id="notification-settings-title">알림 설정</h1>
      {items.map((item) => (
        <Switch
          key={item.key}
          checked={settings[item.key]}
          onCheckedChange={(checked) => handleChange(item.key, checked)}
        >
          {item.label}
        </Switch>
      ))}
      {errorMessage && <p role="alert">{errorMessage}</p>}
    </section>
  )
}
