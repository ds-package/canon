import { useState } from 'react'
import { Switch } from '@canon/react'

type NotificationKey = 'push' | 'newsletter' | 'marketing'
type NotificationSettingsValue = Record<NotificationKey, boolean>

const initialSettings: NotificationSettingsValue = {
  push: true,
  newsletter: false,
  marketing: false,
}

// shortcut: 서버 API가 아직 없어 저장을 흉내 낸다. 실제 API가 생기면 이 함수만 바꾼다.
async function saveNotificationSetting(key: NotificationKey, enabled: boolean): Promise<void> {
  void key
  void enabled
}

const rows: { key: NotificationKey; label: string; description: string }[] = [
  { key: 'push', label: '푸시 알림', description: '주문과 배송 상태를 앱 푸시로 받습니다.' },
  { key: 'newsletter', label: '이메일 소식', description: '새 기능과 업데이트 소식을 이메일로 받습니다.' },
  { key: 'marketing', label: '마케팅 정보 수신', description: '혜택과 이벤트 정보를 받습니다.' },
]

/**
 * 알림 수신 설정 화면. 스위치를 바꾸면 바로 서버에 저장한다.
 * 저장이 실패하면 스위치를 이전 값으로 되돌리고 오류를 보여 준다.
 */
export function NotificationSettings() {
  const [settings, setSettings] = useState<NotificationSettingsValue>(initialSettings)
  const [saveError, setSaveError] = useState<string | null>(null)

  async function handleChange(key: NotificationKey, enabled: boolean) {
    const previous = settings[key]
    setSettings((current) => ({ ...current, [key]: enabled }))
    setSaveError(null)
    try {
      await saveNotificationSetting(key, enabled)
    } catch {
      setSettings((current) => ({ ...current, [key]: previous }))
      setSaveError('설정을 저장하지 못했습니다. 다시 시도해 주세요.')
    }
  }

  return (
    <section aria-labelledby="notification-settings-title">
      <h1 id="notification-settings-title">알림 설정</h1>
      {rows.map((row) => (
        <Switch
          key={row.key}
          checked={settings[row.key]}
          onCheckedChange={(enabled) => handleChange(row.key, enabled)}
          description={row.description}
        >
          {row.label}
        </Switch>
      ))}
      {saveError && <p role="alert">{saveError}</p>}
    </section>
  )
}
