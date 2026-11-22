import { useState } from 'react'
import { Switch } from '@canon/react'

type SettingKey = 'push' | 'email' | 'marketing'
type Settings = Record<SettingKey, boolean>

// stub: 서버에 알림 설정을 저장한다.
async function saveNotificationSetting(key: SettingKey, value: boolean): Promise<void> {
  void key
  void value
}

export function NotificationSettings() {
  const [settings, setSettings] = useState<Settings>({ push: true, email: true, marketing: false })
  const [error, setError] = useState<string | null>(null)

  async function change(key: SettingKey, value: boolean) {
    setError(null)
    setSettings((prev) => ({ ...prev, [key]: value }))
    try {
      await saveNotificationSetting(key, value)
    } catch {
      // 저장에 실패하면 이전 값으로 되돌린다.
      setSettings((prev) => ({ ...prev, [key]: !value }))
      setError('설정을 저장하지 못했습니다. 다시 시도해 주세요.')
    }
  }

  return (
    <section>
      <h1>알림 설정</h1>
      <Switch checked={settings.push} onCheckedChange={(v) => change('push', v)}>
        푸시 알림
      </Switch>
      <Switch checked={settings.email} onCheckedChange={(v) => change('email', v)}>
        이메일 소식
      </Switch>
      <Switch checked={settings.marketing} onCheckedChange={(v) => change('marketing', v)}>
        마케팅 정보 수신
      </Switch>
      {error && <p role="alert">{error}</p>}
    </section>
  )
}
