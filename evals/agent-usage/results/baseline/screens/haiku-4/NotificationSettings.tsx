import { useState } from 'react'
import { Switch } from '@canon/react'

export type NotificationKey = 'push' | 'email' | 'marketing'

export type NotificationSettingsValue = Record<NotificationKey, boolean>

const initialSettings: NotificationSettingsValue = {
  push: true,
  email: true,
  marketing: false,
}

// stub: 서버 API가 생기면 교체한다. 설정 한 항목을 저장한다.
async function saveNotificationSetting(key: NotificationKey, enabled: boolean): Promise<void> {
  void key
  void enabled
}

export function NotificationSettings() {
  const [settings, setSettings] = useState<NotificationSettingsValue>(initialSettings)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleChange(key: NotificationKey, enabled: boolean) {
    const previous = settings[key]
    setErrorMessage(null)
    setSettings((current) => ({ ...current, [key]: enabled }))
    try {
      await saveNotificationSetting(key, enabled)
    } catch {
      setSettings((current) => ({ ...current, [key]: previous }))
      setErrorMessage('설정을 저장하지 못했습니다. 다시 시도해 주세요.')
    }
  }

  return (
    <main>
      <h1>알림 설정</h1>
      <section aria-label="알림 수신 설정">
        <Switch
          checked={settings.push}
          onCheckedChange={(enabled) => handleChange('push', enabled)}
          description="새 메시지와 주문 상태를 기기 알림으로 받습니다."
        >
          푸시 알림
        </Switch>
        <Switch
          checked={settings.email}
          onCheckedChange={(enabled) => handleChange('email', enabled)}
          description="중요한 계정 소식을 이메일로 받습니다."
        >
          이메일 소식
        </Switch>
        <Switch
          checked={settings.marketing}
          onCheckedChange={(enabled) => handleChange('marketing', enabled)}
          description="이벤트와 혜택 소식을 받습니다."
        >
          마케팅 정보 수신
        </Switch>
      </section>
      {errorMessage && <p role="alert">{errorMessage}</p>}
    </main>
  )
}
