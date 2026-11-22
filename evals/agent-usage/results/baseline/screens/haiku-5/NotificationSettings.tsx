import { useState } from 'react'
import { Switch } from '@canon/react'

type NotificationKey = 'push' | 'email' | 'marketing'

type NotificationSettingsState = Record<NotificationKey, boolean>

// 서버 연동 전 stub. 실제 구현에서는 변경된 설정 하나를 서버에 저장한다.
async function saveNotificationSetting(key: NotificationKey, enabled: boolean): Promise<void> {
  void key
  void enabled
}

const initialSettings: NotificationSettingsState = {
  push: true,
  email: true,
  marketing: false,
}

export function NotificationSettings() {
  const [settings, setSettings] = useState<NotificationSettingsState>(initialSettings)
  const [error, setError] = useState<string | null>(null)

  async function handleChange(key: NotificationKey, enabled: boolean) {
    const previous = settings[key]
    setSettings((current) => ({ ...current, [key]: enabled }))
    setError(null)
    try {
      await saveNotificationSetting(key, enabled)
    } catch {
      setSettings((current) => ({ ...current, [key]: previous }))
      setError('설정을 저장하지 못했습니다. 다시 시도해 주세요.')
    }
  }

  return (
    <main>
      <h1>알림 설정</h1>
      <section aria-label="알림 수신 설정">
        <Switch
          checked={settings.push}
          onCheckedChange={(enabled) => handleChange('push', enabled)}
          description="중요한 소식을 기기로 받습니다."
        >
          푸시 알림
        </Switch>
        <Switch
          checked={settings.email}
          onCheckedChange={(enabled) => handleChange('email', enabled)}
          description="소식을 이메일로 받습니다."
        >
          이메일 소식
        </Switch>
        <Switch
          checked={settings.marketing}
          onCheckedChange={(enabled) => handleChange('marketing', enabled)}
          description="이벤트와 프로모션 정보를 받습니다."
        >
          마케팅 정보 수신
        </Switch>
      </section>
      {error && <p role="alert">{error}</p>}
    </main>
  )
}
