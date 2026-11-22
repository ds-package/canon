import { useState } from 'react'
import { Switch } from '@canon/react'

type SettingKey = 'push' | 'email' | 'marketing'
type Settings = Record<SettingKey, boolean>

// stub: 서버 저장 API가 생기면 실제 호출로 바꾼다.
async function saveNotificationSetting(key: SettingKey, enabled: boolean): Promise<void> {
  void key
  void enabled
  await new Promise((resolve) => setTimeout(resolve, 300))
}

const items: { key: SettingKey; label: string; description: string }[] = [
  { key: 'push', label: '푸시 알림', description: '주문과 배송 소식을 기기로 바로 받는다.' },
  { key: 'email', label: '이메일 소식', description: '새 소식을 이메일로 받는다.' },
  { key: 'marketing', label: '마케팅 정보 수신', description: '혜택과 이벤트 안내를 받는다.' },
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
      // 저장에 실패하면 화면 값을 이전 상태로 되돌린다.
      setSettings((prev) => ({ ...prev, [key]: !enabled }))
      setError('설정을 저장하지 못했다. 잠시 후 다시 시도해 주세요.')
    }
  }

  return (
    <section aria-labelledby="notification-settings-title">
      <h2 id="notification-settings-title">알림 설정</h2>
      {items.map((item) => (
        <Switch
          key={item.key}
          checked={settings[item.key]}
          onCheckedChange={(enabled) => void change(item.key, enabled)}
          description={item.description}
        >
          {item.label}
        </Switch>
      ))}
      {error && <p role="alert">{error}</p>}
    </section>
  )
}
