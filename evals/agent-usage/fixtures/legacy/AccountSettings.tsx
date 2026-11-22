import { useState } from 'react'
import { SignOutIcon } from '@phosphor-icons/react'

// 서버 호출은 아직 stub이다.
async function saveSetting(key: string, value: boolean | number | string) {}
async function signOut() {}

export function AccountSettings() {
  const [loginAlert, setLoginAlert] = useState(true)
  const [publicProfile, setPublicProfile] = useState(false)
  const [language, setLanguage] = useState('ko')
  const [sessionMinutes, setSessionMinutes] = useState(30)

  return (
    <section>
      <header>
        <h2>계정 설정</h2>
        <button type="button" aria-label="로그아웃" onClick={() => void signOut()}>
          <SignOutIcon />
        </button>
      </header>
      <label>
        <input
          type="checkbox"
          checked={loginAlert}
          onChange={(e) => { setLoginAlert(e.target.checked); void saveSetting('loginAlert', e.target.checked) }}
        />
        새 기기 로그인 알림
      </label>
      <label>
        <input
          type="checkbox"
          checked={publicProfile}
          onChange={(e) => { setPublicProfile(e.target.checked); void saveSetting('publicProfile', e.target.checked) }}
        />
        프로필 공개
      </label>
      <label>
        표시 언어
        <select
          value={language}
          onChange={(e) => { setLanguage(e.target.value); void saveSetting('language', e.target.value) }}
        >
          <option value="ko">한국어</option>
          <option value="en">English</option>
          <option value="ja">日本語</option>
        </select>
      </label>
      <label>
        자동 로그아웃(분)
        <input
          type="number"
          min={5}
          max={120}
          step={5}
          value={sessionMinutes}
          onChange={(e) => { const next = Number(e.target.value); setSessionMinutes(next); void saveSetting('sessionMinutes', next) }}
        />
      </label>
    </section>
  )
}
