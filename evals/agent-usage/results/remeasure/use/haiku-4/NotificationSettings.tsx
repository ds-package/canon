import { useEffect, useState } from 'react'
import { Switch } from '@canon/react'

type NotificationKey = 'push' | 'newsletter' | 'marketing'

type NotificationSettingsValue = Record<NotificationKey, boolean>

// 서버 호출 stub: 저장 API가 붙기 전까지 항상 성공한다.
async function saveNotificationSetting(key: NotificationKey, enabled: boolean): Promise<void> {
  void key
  void enabled
}

// 서버 호출 stub: 현재 설정을 읽는 API가 붙기 전까지 기본값을 돌려준다.
async function fetchNotificationSettings(): Promise<NotificationSettingsValue> {
  return { push: true, newsletter: false, marketing: false }
}

const items: { key: NotificationKey; label: string; description: string }[] = [
  { key: 'push', label: '푸시 알림', description: '주문 상태와 중요한 소식을 앱 푸시로 받습니다.' },
  { key: 'newsletter', label: '이메일 소식', description: '서비스 업데이트와 새 기능 소식을 이메일로 받습니다.' },
  { key: 'marketing', label: '마케팅 정보 수신', description: '프로모션과 혜택 정보를 받습니다.' },
]

export function NotificationSettings() {
  const [settings, setSettings] = useState<NotificationSettingsValue>({
    push: false,
    newsletter: false,
    marketing: false,
  })

  useEffect(() => {
    let active = true
    void fetchNotificationSettings().then((loaded) => {
      if (active) setSettings(loaded)
    })
    return () => {
      active = false
    }
  }, [])

  const handleChange = async (key: NotificationKey, enabled: boolean) => {
    setSettings((prev) => ({ ...prev, [key]: enabled }))
    try {
      await saveNotificationSetting(key, enabled)
    } catch {
      setSettings((prev) => ({ ...prev, [key]: !enabled }))
    }
  }

  return (
    <main>
      <h1>알림 설정</h1>
      <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: '16px' }}>
        {items.map((item) => (
          <li key={item.key}>
            <Switch
              checked={settings[item.key]}
              onCheckedChange={(enabled) => void handleChange(item.key, enabled)}
              description={item.description}
            >
              {item.label}
            </Switch>
          </li>
        ))}
      </ul>
    </main>
  )
}
