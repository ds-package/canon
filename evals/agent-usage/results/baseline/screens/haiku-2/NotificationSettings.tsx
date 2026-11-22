import { useState } from 'react'
import { Switch } from '@canon/react'

type NotificationKey = 'push' | 'email' | 'marketing'

type NotificationSettingsValue = Record<NotificationKey, boolean>

const items: { key: NotificationKey; label: string; description: string }[] = [
  { key: 'push', label: '푸시 알림', description: '기기로 바로 알림을 받습니다.' },
  { key: 'email', label: '이메일 소식', description: '새 기능과 중요한 공지를 이메일로 받습니다.' },
  { key: 'marketing', label: '마케팅 정보 수신', description: '이벤트와 혜택 소식을 받습니다.' },
]

// shortcut: stub. 서버 저장 API가 생기면 이 함수를 실제 호출로 바꾼다.
async function saveNotificationSettings(settings: NotificationSettingsValue): Promise<void> {
  void settings
}

export function NotificationSettings() {
  const [settings, setSettings] = useState<NotificationSettingsValue>({
    push: true,
    email: false,
    marketing: false,
  })
  const [saveError, setSaveError] = useState<string | null>(null)

  function handleChange(key: NotificationKey, checked: boolean) {
    const next = { ...settings, [key]: checked }
    setSettings(next)
    setSaveError(null)
    saveNotificationSettings(next).catch(() => {
      // 저장에 실패하면 바꾼 값을 되돌리고 알린다.
      setSettings((current) => ({ ...current, [key]: !checked }))
      setSaveError('설정을 저장하지 못했습니다. 다시 시도해 주세요.')
    })
  }

  return (
    <section>
      <h1>알림 설정</h1>
      {items.map((item) => (
        <Switch
          key={item.key}
          checked={settings[item.key]}
          onCheckedChange={(checked) => handleChange(item.key, checked)}
          description={item.description}
        >
          {item.label}
        </Switch>
      ))}
      {saveError && <p role="alert">{saveError}</p>}
    </section>
  )
}
