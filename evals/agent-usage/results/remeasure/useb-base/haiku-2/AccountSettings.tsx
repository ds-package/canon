import { useState } from 'react'
import { SignOutIcon } from '@phosphor-icons/react'
import { IconButton, NumberField, Select, SelectItem, Switch } from '@canon/react'

// 서버 호출은 아직 stub이다.
async function saveSetting(key: string, value: boolean | number | string) {}
async function signOut() {}

// 설정은 바꾸는 즉시 저장된다. 즉시 적용되는 켜기와 끄기는 Switch로 표현한다.
export function AccountSettings() {
  const [loginAlert, setLoginAlert] = useState(true)
  const [publicProfile, setPublicProfile] = useState(false)
  const [language, setLanguage] = useState<string | null>('ko')
  const [sessionMinutes, setSessionMinutes] = useState<number | null>(30)

  return (
    <section>
      <header>
        <h2>계정 설정</h2>
        <IconButton icon={<SignOutIcon />} aria-label="로그아웃" onPress={() => void signOut()} />
      </header>
      <Switch
        checked={loginAlert}
        onCheckedChange={(v) => { setLoginAlert(v); void saveSetting('loginAlert', v) }}
      >
        새 기기 로그인 알림
      </Switch>
      <Switch
        checked={publicProfile}
        onCheckedChange={(v) => { setPublicProfile(v); void saveSetting('publicProfile', v) }}
      >
        프로필 공개
      </Switch>
      <Select
        label="표시 언어"
        value={language}
        onValueChange={(v) => {
          if (v === null) return
          setLanguage(v)
          void saveSetting('language', v)
        }}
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
        onValueChange={(v) => {
          setSessionMinutes(v)
          // 빈 값은 저장하지 않는다. 기존 화면은 빈 값을 0으로 저장했다.
          if (v !== null) void saveSetting('sessionMinutes', v)
        }}
      />
    </section>
  )
}
