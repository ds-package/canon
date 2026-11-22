import { useState } from 'react'
import { Switch } from '@canon/react'

type NotificationKey = 'push' | 'emailNews' | 'marketing'

type NotificationSettingsValue = Record<NotificationKey, boolean>

const ITEMS: { key: NotificationKey; label: string; description: string }[] = [
  { key: 'push', label: '푸시 알림', description: '새 소식과 활동을 기기로 받습니다.' },
  { key: 'emailNews', label: '이메일 소식', description: '서비스 소식을 이메일로 받습니다.' },
  { key: 'marketing', label: '마케팅 정보 수신', description: '혜택과 이벤트 정보를 받습니다.' },
]

// Stub: replace with the real settings API call.
async function saveNotificationSetting(key: NotificationKey, enabled: boolean): Promise<void> {
  void key
  void enabled
}

export function NotificationSettings() {
  const [settings, setSettings] = useState<NotificationSettingsValue>({
    push: false,
    emailNews: false,
    marketing: false,
  })
  const [saveFailed, setSaveFailed] = useState(false)

  async function handleChange(key: NotificationKey, next: boolean) {
    const previous = settings[key]
    setSettings((current) => ({ ...current, [key]: next }))
    setSaveFailed(false)
    try {
      await saveNotificationSetting(key, next)
    } catch {
      setSettings((current) => ({ ...current, [key]: previous }))
      setSaveFailed(true)
    }
  }

  return (
    <section>
      <h1>알림 설정</h1>
      {ITEMS.map((item) => (
        <Switch
          key={item.key}
          checked={settings[item.key]}
          onCheckedChange={(next) => void handleChange(item.key, next)}
          description={item.description}
        >
          {item.label}
        </Switch>
      ))}
      {saveFailed && <p role="alert">설정을 저장하지 못했습니다. 다시 시도해 주세요.</p>}
    </section>
  )
}
