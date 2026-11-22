import { useState } from 'react'
import { Switch } from '@canon/react'

type SettingKey = 'push' | 'email' | 'marketing'

// stub: 실제 서버 저장 API로 교체한다.
async function saveNotificationSetting(key: SettingKey, enabled: boolean): Promise<void> {
  void key
  void enabled
  await new Promise((resolve) => setTimeout(resolve, 300))
}

export function NotificationSettings() {
  const [settings, setSettings] = useState<Record<SettingKey, boolean>>({
    push: true,
    email: true,
    marketing: false,
  })
  const [error, setError] = useState<string | null>(null)

  async function change(key: SettingKey, enabled: boolean) {
    setError(null)
    setSettings((prev) => ({ ...prev, [key]: enabled }))
    try {
      await saveNotificationSetting(key, enabled)
    } catch {
      // 저장에 실패하면 이전 값으로 되돌린다.
      setSettings((prev) => ({ ...prev, [key]: !enabled }))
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
