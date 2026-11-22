import { useState } from 'react'
import { IconButton, NumberField, Select, SelectItem, Switch } from '@canon/react'
import { SignOutIcon } from '@phosphor-icons/react'

// 서버 호출은 아직 stub이다.
async function saveSetting(key: string, value: boolean | number | string) {}
async function signOut() {}

const stack = { display: 'flex', flexDirection: 'column', gap: 16 } as const

export function AccountSettings() {
  const [loginAlert, setLoginAlert] = useState(true)
  const [publicProfile, setPublicProfile] = useState(false)
  const [language, setLanguage] = useState<string | null>('ko')
  const [sessionMinutes, setSessionMinutes] = useState<number | null>(30)

  return (
    <section style={stack}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2>계정 설정</h2>
        <IconButton icon={<SignOutIcon />} aria-label="로그아웃" onPress={() => void signOut()} />
      </header>
      <Switch
        checked={loginAlert}
        onCheckedChange={(next) => { setLoginAlert(next); void saveSetting('loginAlert', next) }}
      >
        새 기기 로그인 알림
      </Switch>
      <Switch
        checked={publicProfile}
        onCheckedChange={(next) => { setPublicProfile(next); void saveSetting('publicProfile', next) }}
      >
        프로필 공개
      </Switch>
      <Select
        label="표시 언어"
        value={language}
        onValueChange={(next) => { setLanguage(next); if (next !== null) void saveSetting('language', next) }}
      >
        <SelectItem id="ko">한국어</SelectItem>
        <SelectItem id="en">English</SelectItem>
        <SelectItem id="ja">日本語</SelectItem>
      </Select>
      <NumberField
        label="자동 로그아웃(분)"
        minValue={5}
        maxValue={120}
        step={5}
        value={sessionMinutes}
        onValueChange={(next) => { setSessionMinutes(next); if (next !== null) void saveSetting('sessionMinutes', next) }}
      />
    </section>
  )
}
