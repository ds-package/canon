import { useState } from 'react'
import { Switch } from '@canon/react'

type SettingKey = 'push' | 'email' | 'marketing'

const settingLabels: Record<SettingKey, string> = {
  push: '푸시 알림',
  email: '이메일 소식',
  marketing: '마케팅 정보 수신',
}

// stub: 서버 저장 API가 생기면 교체한다.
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
    setError(null)
    setValues((prev) => ({ ...prev, [key]: enabled }))
    try {
      await saveNotificationSetting(key, enabled)
    } catch {
      // 저장에 실패하면 이전 값으로 되돌린다.
      setValues((prev) => ({ ...prev, [key]: !enabled }))
      setError(`${settingLabels[key]} 설정을 저장하지 못했다. 다시 시도해 주세요.`)
    }
  }

  return (
    <section>
      <h1>알림 설정</h1>
      {(Object.keys(settingLabels) as SettingKey[]).map((key) => (
        <Switch key={key} checked={values[key]} onCheckedChange={(enabled) => change(key, enabled)}>
          {settingLabels[key]}
        </Switch>
      ))}
      {error && <p role="alert">{error}</p>}
    </section>
  )
}
