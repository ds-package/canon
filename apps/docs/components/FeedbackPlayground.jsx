'use client'

import { useEffect, useState } from 'react'
import { Badge, Banner, Button, Spinner, ToastProvider, useToast } from '@canon/react'

import { feedbackExamples, spinnerSizes } from '../lib/feedback-playground.mjs'

function FeedbackPlayground({ children }) {
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    const previousTheme = root.getAttribute('data-theme')
    root.setAttribute('data-theme', dark ? 'dark' : 'light')
    return () => {
      if (previousTheme === null) root.removeAttribute('data-theme')
      else root.setAttribute('data-theme', previousTheme)
    }
  }, [dark])

  return (
    <section className="feedback-playground" aria-label="Playground">
      <label><input type="checkbox" checked={dark} onChange={(event) => setDark(event.target.checked)} /> 다크 모드</label>
      <div className="feedback-playground-stage">{children}</div>
    </section>
  )
}

export function BadgePlayground() {
  return (
    <FeedbackPlayground>
      {['subtle', 'outline'].map((variant) => (
        <div className="feedback-playground-row" key={variant}>
          {feedbackExamples.map(({ tone, label }) => <Badge key={tone} tone={tone} variant={variant}>{label}</Badge>)}
          <Badge variant={variant} aria-label="읽지 않은 메시지 3개">3</Badge>
        </div>
      ))}
    </FeedbackPlayground>
  )
}

export function SpinnerPlayground() {
  return (
    <FeedbackPlayground>
      <div className="feedback-playground-row">
        {spinnerSizes.map((size) => <span key={size}><Spinner size={size} aria-hidden /> {size}</span>)}
      </div>
      <div><Spinner aria-label="진행 중" /> 파일을 불러오는 중</div>
    </FeedbackPlayground>
  )
}

export function BannerPlayground() {
  const [dismissed, setDismissed] = useState(false)
  return (
    <FeedbackPlayground>
      {feedbackExamples.map(({ tone, banner, label }) => (
        <Banner key={tone} tone={tone}>{label} · {banner}</Banner>
      ))}
      {dismissed
        ? <Button size="sm" onPress={() => setDismissed(false)}>닫기 예시 다시 보기</Button>
        : <Banner onDismiss={() => setDismissed(true)} dismissLabel="안내 닫기">보고서가 새 위치로 이동했어요.</Banner>}
    </FeedbackPlayground>
  )
}

function ToastButtons() {
  const showToast = useToast()
  return (
    <div className="feedback-playground-row">
      {feedbackExamples.map(({ tone, label, toast }) => (
        <Button key={tone} size="sm" onPress={() => showToast({
          children: toast,
          tone,
          urgent: tone === 'negative',
          dismissLabel: label + ' 알림 닫기',
          action: tone === 'neutral' ? { label: '되돌리기', onPress: () => showToast({
            children: '저장을 되돌렸어요.',
            dismissLabel: '되돌리기 알림 닫기',
          }) } : undefined,
        })}>{label} 알림</Button>
      ))}
    </div>
  )
}

export function ToastPlayground() {
  return <FeedbackPlayground><ToastProvider><ToastButtons /></ToastProvider></FeedbackPlayground>
}
