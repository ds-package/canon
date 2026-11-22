import { useState } from 'react'
import { Switch } from '@canon/react'

type SettingKey = 'push' | 'email' | 'marketing'

// Stub: replace with the real server call.
async function saveNotificationSetting(key: SettingKey, enabled: boolean): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 300))
  void key
  void enabled
}

export function NotificationSettings() {
  const [settings, setSettings] = useState<Record<SettingKey, boolean>>({
    push: false,
    email: false,
    marketing: false,
  })
  const [error, setError] = useState<string | null>(null)

  async function change(key: SettingKey, enabled: boolean) {
    setError(null)
    setSettings((prev) => ({ ...prev, [key]: enabled }))
    try {
      await saveNotificationSetting(key, enabled)
    } catch {
      // Roll back so the screen matches what the server has.
      setSettings((prev) => ({ ...prev, [key]: !enabled }))
      setError('설정을 저장하지 못했습니다. 다시 시도해 주세요.')
    }
  }

  return (
    <main>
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
    </main>
  )
}
