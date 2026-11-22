import { useEffect, useState } from 'react'
import { Switch } from '@canon/react'

export interface NotificationSettingsValue {
  push: boolean
  emailNews: boolean
  marketing: boolean
}

const defaultSettings: NotificationSettingsValue = {
  push: true,
  emailNews: false,
  marketing: false,
}

/**
 * 서버에서 알림 설정을 읽는다.
 * 아직 서버 API가 없어 기본값을 그대로 돌려주는 stub이다.
 */
export async function fetchNotificationSettings(): Promise<NotificationSettingsValue> {
  return defaultSettings
}

/**
 * 바뀐 알림 설정을 서버에 저장한다.
 * 아직 서버 API가 없어 아무 일도 하지 않는 stub이다.
 */
export async function saveNotificationSettings(_settings: NotificationSettingsValue): Promise<void> {}

/**
 * 알림 설정 화면이다. 각 스위치를 바꾸면 즉시 서버에 저장한다.
 * 저장이 실패하면 바꾸기 전 값으로 되돌린다.
 */
export function NotificationSettings() {
  const [settings, setSettings] = useState<NotificationSettingsValue>(defaultSettings)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    fetchNotificationSettings()
      .then((loaded) => {
        if (active) setSettings(loaded)
      })
      .catch(() => {
        if (active) setErrorMessage('알림 설정을 불러오지 못했습니다.')
      })
    return () => {
      active = false
    }
  }, [])

  async function update<K extends keyof NotificationSettingsValue>(key: K, checked: boolean) {
    const previous = settings
    const next = { ...settings, [key]: checked }
    setSettings(next)
    setErrorMessage(null)
    try {
      await saveNotificationSettings(next)
    } catch {
      setSettings(previous)
      setErrorMessage('알림 설정을 저장하지 못했습니다. 다시 시도해 주세요.')
    }
  }

  return (
    <section aria-labelledby="notification-settings-title">
      <h1 id="notification-settings-title">알림 설정</h1>
      <Switch
        checked={settings.push}
        onCheckedChange={(checked) => update('push', checked)}
        description="중요한 소식을 기기 알림으로 받습니다."
      >
        푸시 알림
      </Switch>
      <Switch
        checked={settings.emailNews}
        onCheckedChange={(checked) => update('emailNews', checked)}
        description="서비스 소식을 이메일로 받습니다."
      >
        이메일 소식
      </Switch>
      <Switch
        checked={settings.marketing}
        onCheckedChange={(checked) => update('marketing', checked)}
        description="혜택과 이벤트 정보를 받습니다."
      >
        마케팅 정보 수신
      </Switch>
      {errorMessage && <p role="alert">{errorMessage}</p>}
    </section>
  )
}
