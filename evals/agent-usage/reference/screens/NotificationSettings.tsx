import { useState } from 'react'
import { Switch } from '@canon/react'
async function save(key: string, value: boolean) {}
export function NotificationSettings() {
  const [push, setPush] = useState(false); const [email, setEmail] = useState(false); const [mkt, setMkt] = useState(false)
  return <section>
    <Switch checked={push} onCheckedChange={(v) => { setPush(v); void save('push', v) }}>푸시 알림</Switch>
    <Switch checked={email} onCheckedChange={(v) => { setEmail(v); void save('email', v) }}>이메일 소식</Switch>
    <Switch checked={mkt} onCheckedChange={(v) => { setMkt(v); void save('marketing', v) }}>마케팅 정보 수신</Switch>
  </section>
}
