import { useState } from 'react'
import { Switch } from '@canon/react'
import './screens.css'

type NotificationKey = 'push' | 'email' | 'marketing'

type NotificationPreferences = Record<NotificationKey, boolean>

/** 알림 설정 한 항목을 서버에 저장한다. 서버 API가 생기기 전까지 쓰는 stub이다. */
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

  async function handleChange(key: NotificationKey, enabled: boolean) {
    const previous = preferences[key]
    setPreferences((current) => ({ ...current, [key]: enabled }))
    setErrorMessage(null)
    try {
      await saveNotificationPreference(key, enabled)
    } catch {
      // 저장에 실패하면 화면 값을 서버 값으로 되돌린다.
      setPreferences((current) => ({ ...current, [key]: previous }))
      setErrorMessage('설정을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.')
    }
  }

  return (
    <section className="screen" aria-labelledby="notification-settings-title">
      <h1 id="notification-settings-title" className="screen-title">알림 설정</h1>
      <div className="screen-stack">
        <Switch
          checked={preferences.push}
          onCheckedChange={(enabled) => handleChange('push', enabled)}
          description="주문, 배송, 메시지 소식을 기기 알림으로 받습니다."
        >
          푸시 알림
        </Switch>
        <Switch
          checked={preferences.email}
          onCheckedChange={(enabled) => handleChange('email', enabled)}
          description="새 기능과 서비스 소식을 이메일로 받습니다."
        >
          이메일 소식
        </Switch>
        <Switch
          checked={preferences.marketing}
          onCheckedChange={(enabled) => handleChange('marketing', enabled)}
          description="할인과 이벤트 같은 광고성 정보를 받습니다."
        >
          마케팅 정보 수신
        </Switch>
      </div>
      {errorMessage && (
        <p className="screen-message" role="alert">{errorMessage}</p>
      )}
    </section>
  )
}
