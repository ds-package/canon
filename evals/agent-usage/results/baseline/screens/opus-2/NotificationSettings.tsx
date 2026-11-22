import { useState } from 'react'
import { Switch } from '@canon/react'
import './screens.css'

type NotificationKey = 'push' | 'email' | 'marketing'

type NotificationPreferences = Record<NotificationKey, boolean>

// Stub: replace with the real preferences API.
async function saveNotificationPreference(key: NotificationKey, enabled: boolean): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 300))
  void key
  void enabled
}

const initialPreferences: NotificationPreferences = {
  push: true,
  email: false,
  marketing: false,
}

export function NotificationSettings() {
  const [preferences, setPreferences] = useState(initialPreferences)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Switch applies immediately: update optimistically, then roll back if saving fails.
  async function handleChange(key: NotificationKey, enabled: boolean) {
    setErrorMessage(null)
    setPreferences((current) => ({ ...current, [key]: enabled }))
    try {
      await saveNotificationPreference(key, enabled)
    } catch {
      setPreferences((current) => ({ ...current, [key]: !enabled }))
      setErrorMessage('설정을 저장하지 못했습니다. 다시 시도해 주세요.')
    }
  }

  return (
    <section className="screen" aria-labelledby="notification-settings-title">
      <h1 id="notification-settings-title" className="screen-title">알림 설정</h1>
      <div className="screen-stack">
        <Switch
          checked={preferences.push}
          onCheckedChange={(checked) => handleChange('push', checked)}
          description="새 메시지와 주문 상태를 기기 알림으로 받습니다."
        >
          푸시 알림
        </Switch>
        <Switch
          checked={preferences.email}
          onCheckedChange={(checked) => handleChange('email', checked)}
          description="서비스 소식을 이메일로 받습니다."
        >
          이메일 소식
        </Switch>
        <Switch
          checked={preferences.marketing}
          onCheckedChange={(checked) => handleChange('marketing', checked)}
          description="할인과 이벤트 정보를 받습니다."
        >
          마케팅 정보 수신
        </Switch>
      </div>
      {errorMessage && <p className="screen-message" role="alert">{errorMessage}</p>}
    </section>
  )
}
