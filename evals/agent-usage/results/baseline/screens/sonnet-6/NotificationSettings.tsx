import { useState } from 'react'
import { Switch } from '@canon/react'

type SettingKey = 'push' | 'email' | 'marketing'

// Stub: replace with the real settings API call.
async function saveNotificationSetting(key: SettingKey, enabled: boolean): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 300))
  void key
  void enabled
}

export function NotificationSettings() {
  const [values, setValues] = useState<Record<SettingKey, boolean>>({
    push: true,
    email: true,
    marketing: false,
  })
  const [error, setError] = useState<string | null>(null)

  async function change(key: SettingKey, enabled: boolean) {
    setValues((prev) => ({ ...prev, [key]: enabled }))
    setError(null)
    try {
      await saveNotificationSetting(key, enabled)
    } catch {
      // Roll back the optimistic update.
      setValues((prev) => ({ ...prev, [key]: !enabled }))
      setError('설정을 저장하지 못했습니다. 다시 시도해 주세요.')
    }
  }

  return (
    <main>
      <h1>알림 설정</h1>
      <Switch
        checked={values.push}
        onCheckedChange={(v) => change('push', v)}
        description="앱에서 중요한 활동을 푸시 알림으로 받습니다."
      >
        푸시 알림
      </Switch>
      <Switch
        checked={values.email}
        onCheckedChange={(v) => change('email', v)}
        description="새로운 소식을 이메일로 받습니다."
      >
        이메일 소식
      </Switch>
      <Switch
        checked={values.marketing}
        onCheckedChange={(v) => change('marketing', v)}
        description="이벤트와 혜택 정보를 받습니다."
      >
        마케팅 정보 수신
      </Switch>
      {error && <p role="alert">{error}</p>}
    </main>
  )
}
