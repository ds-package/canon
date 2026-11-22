import { useState } from 'react'
import { Switch } from '@canon/react'
import './screens.css'

type NotificationKey = 'push' | 'email' | 'marketing'
type NotificationPreferences = Record<NotificationKey, boolean>

/** 알림 설정 한 항목을 서버에 저장한다. 서버 API가 생기기 전까지의 stub이다. */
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

/** 알림 수신 설정 화면이다. 각 Switch는 바꾸는 즉시 서버에 저장된다. */
export function NotificationSettings() {
  const [preferences, setPreferences] = useState(initialPreferences)

  async function handleChange(key: NotificationKey, enabled: boolean) {
    const previous = preferences[key]
    setPreferences((current) => ({ ...current, [key]: enabled }))
    try {
      await saveNotificationPreference(key, enabled)
    } catch {
      // 저장에 실패하면 화면 상태를 서버 상태로 되돌린다.
      setPreferences((current) => ({ ...current, [key]: previous }))
    }
  }

  return (
    <section className="screen" aria-labelledby="notification-settings-title">
      <h1 id="notification-settings-title">알림 설정</h1>
      <Switch
        checked={preferences.push}
        onCheckedChange={(checked) => handleChange('push', checked)}
        description="주문, 배송 같은 소식을 휴대폰 알림으로 받습니다."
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
    </section>
  )
}
