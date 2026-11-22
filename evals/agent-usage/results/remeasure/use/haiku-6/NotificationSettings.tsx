import { useState } from 'react'
import { Switch } from '@canon/react'

type NotificationKey = 'push' | 'emailNews' | 'marketing'

type NotificationSettingsValue = Record<NotificationKey, boolean>

const initialSettings: NotificationSettingsValue = {
  push: true,
  emailNews: false,
  marketing: false,
}

// stub: 알림 설정 저장 API가 아직 없다. 실제 호출로 바꾸면 실패 시 reject된다.
async function saveNotificationSettings(settings: NotificationSettingsValue): Promise<void> {
  void settings
}

const items: { key: NotificationKey; label: string }[] = [
  { key: 'push', label: '푸시 알림' },
  { key: 'emailNews', label: '이메일 소식' },
  { key: 'marketing', label: '마케팅 정보 수신' },
]

export function NotificationSettings() {
  const [settings, setSettings] = useState(initialSettings)
  const [saveError, setSaveError] = useState<string | null>(null)

  async function handleChange(key: NotificationKey, checked: boolean) {
    const previous = settings
    const next = { ...settings, [key]: checked }
    setSettings(next)
    setSaveError(null)
    try {
      await saveNotificationSettings(next)
    } catch {
      // 저장에 실패하면 화면을 이전 값으로 되돌린다.
      setSettings(previous)
      setSaveError('설정을 저장하지 못했습니다. 다시 시도해 주세요.')
    }
  }

  return (
    <section aria-labelledby="notification-settings-title">
      <h1 id="notification-settings-title">알림 설정</h1>
      <div role="group" aria-label="알림 수신">
        {items.map((item) => (
          <Switch
            key={item.key}
            checked={settings[item.key]}
            onCheckedChange={(checked) => handleChange(item.key, checked)}
          >
            {item.label}
          </Switch>
        ))}
      </div>
      {saveError ? <p role="alert">{saveError}</p> : null}
    </section>
  )
}
