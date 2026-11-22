import { useState } from 'react'
import { Switch } from '@canon/react'

type SettingKey = 'push' | 'email' | 'marketing'
type Settings = Record<SettingKey, boolean>

// stub: 실제 서버 저장 API로 교체한다.
async function saveNotificationSetting(key: SettingKey, enabled: boolean): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 300))
  void key
  void enabled
}

export function NotificationSettings() {
  const [settings, setSettings] = useState<Settings>({ push: true, email: true, marketing: false })
  const [error, setError] = useState<string | null>(null)

  async function change(key: SettingKey, enabled: boolean) {
    setError(null)
    setSettings((prev) => ({ ...prev, [key]: enabled }))
    try {
      await saveNotificationSetting(key, enabled)
    } catch {
      // 저장에 실패하면 화면 값을 이전 상태로 되돌린다.
      setSettings((prev) => ({ ...prev, [key]: !enabled }))
      setError('설정을 저장하지 못했습니다. 다시 시도해 주세요.')
    }
  }

  return (
    <section>
      <h1>알림 설정</h1>
      <Switch
        checked={settings.push}
        onCheckedChange={(v) => change('push', v)}
        description="새 소식이 있을 때 기기로 알려 줍니다."
      >
        푸시 알림
      </Switch>
      <Switch
        checked={settings.email}
        onCheckedChange={(v) => change('email', v)}
        description="이메일로 소식을 보내 드립니다."
      >
        이메일 소식
      </Switch>
      <Switch
        checked={settings.marketing}
        onCheckedChange={(v) => change('marketing', v)}
        description="이벤트와 혜택 정보를 받습니다."
      >
        마케팅 정보 수신
      </Switch>
      {error && <p role="alert">{error}</p>}
    </section>
  )
}
