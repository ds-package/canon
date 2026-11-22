import { useState } from 'react'
import { Switch } from '@canon/react'
import './screens.css'

type NotificationKey = 'push' | 'email' | 'marketing'

type NotificationPreferences = Record<NotificationKey, boolean>

// stub: 서버 저장 API가 생기면 교체한다.
async function saveNotificationPreference(key: NotificationKey, enabled: boolean): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 300))
  console.info('saved notification preference', key, enabled)
}

const initialPreferences: NotificationPreferences = {
  push: true,
  email: false,
  marketing: false,
}

export function NotificationSettings() {
  const [preferences, setPreferences] = useState(initialPreferences)
  const [error, setError] = useState<string | null>(null)

  // 즉시 적용 설정이므로 화면을 먼저 바꾸고, 저장에 실패하면 이전 값으로 되돌린다.
  async function update(key: NotificationKey, enabled: boolean) {
    setError(null)
    setPreferences((current) => ({ ...current, [key]: enabled }))
    try {
      await saveNotificationPreference(key, enabled)
    } catch {
      setPreferences((current) => ({ ...current, [key]: !enabled }))
      setError('설정을 저장하지 못했습니다. 다시 시도해 주세요.')
    }
  }

  return (
    <section className="screen" aria-labelledby="notification-settings-title">
      <h2 className="screen-title" id="notification-settings-title">알림 설정</h2>
      <Switch
        checked={preferences.push}
        onCheckedChange={(checked) => update('push', checked)}
        description="새 메시지와 주문 상태를 기기 알림으로 받습니다."
      >
        푸시 알림
      </Switch>
      <Switch
        checked={preferences.email}
        onCheckedChange={(checked) => update('email', checked)}
        description="서비스 소식을 이메일로 받습니다."
      >
        이메일 소식
      </Switch>
      <Switch
        checked={preferences.marketing}
        onCheckedChange={(checked) => update('marketing', checked)}
        description="할인과 이벤트 정보를 받습니다."
      >
        마케팅 정보 수신
      </Switch>
      {error && <p className="screen-message" data-tone="negative" role="alert">{error}</p>}
    </section>
  )
}
