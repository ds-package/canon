import { useState } from 'react'
import { Switch } from '@canon/react'

type NotificationKey = 'push' | 'emailNews' | 'marketing'

type NotificationSettingsValue = Record<NotificationKey, boolean>

const initialSettings: NotificationSettingsValue = {
  push: true,
  emailNews: false,
  marketing: false,
}

/**
 * 알림 설정 한 항목을 서버에 저장한다.
 * stub: 서버 호출은 아직 없으며 항상 성공한다.
 */
async function saveNotificationSetting(key: NotificationKey, enabled: boolean): Promise<void> {
  void key
  void enabled
}

/**
 * 푸시 알림, 이메일 소식, 마케팅 정보 수신을 켜고 끄는 알림 설정 화면이다.
 * 값을 바꾸면 바로 서버에 저장하고, 저장에 실패하면 이전 값으로 되돌린다.
 */
export function NotificationSettings() {
  const [settings, setSettings] = useState<NotificationSettingsValue>(initialSettings)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleChange(key: NotificationKey, enabled: boolean) {
    const previous = settings[key]
    setSettings((current) => ({ ...current, [key]: enabled }))
    setErrorMessage(null)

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
      <section aria-label="알림 항목">
        <Switch
          checked={settings.push}
          onCheckedChange={(enabled) => handleChange('push', enabled)}
          description="새 메시지와 주문 상태를 기기 알림으로 받습니다."
        >
          푸시 알림
        </Switch>
        <Switch
          checked={settings.emailNews}
          onCheckedChange={(enabled) => handleChange('emailNews', enabled)}
          description="서비스 소식과 업데이트를 이메일로 받습니다."
        >
          이메일 소식
        </Switch>
        <Switch
          checked={settings.marketing}
          onCheckedChange={(enabled) => handleChange('marketing', enabled)}
          description="할인과 이벤트 정보를 받습니다."
        >
          마케팅 정보 수신
        </Switch>
      </section>
      {errorMessage && <p role="alert">{errorMessage}</p>}
    </main>
  )
}
