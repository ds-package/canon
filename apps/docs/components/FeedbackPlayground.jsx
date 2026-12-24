'use client'

import { useEffect, useState } from 'react'
import { Badge, Banner, Button, Dialog, DialogBody, DialogClose, DialogDescription, DialogTitle, DialogTrigger, Spinner, ToastProvider, useToast } from '@canon/react'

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
    <section className="playground" aria-label="Playground">
      <div className="playground-preview">
        <div className="playground-preview-toolbar">
          <label><input type="checkbox" checked={dark} onChange={(event) => setDark(event.target.checked)} /> 다크 모드</label>
        </div>
        <div className="playground-preview-stage playground-feedback-stage">{children}</div>
      </div>
    </section>
  )
}

export function BadgePlayground() {
  return (
    <FeedbackPlayground>
      {['subtle', 'outline'].map((variant) => (
        <div className="playground-controls" key={variant}>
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
      <div className="playground-controls">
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
    <div className="playground-controls">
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
      <DialogTrigger>
        <Button size="sm">Dialog 안에서 알림 띄우기</Button>
        <Dialog>
          <DialogTitle>공유 설정</DialogTitle>
          <DialogDescription>변경사항을 저장하면 알림이 표시돼요.</DialogDescription>
          <DialogClose aria-label="공유 설정 닫기" />
          <DialogBody>
            <Button onPress={() => showToast({
              children: '공유 설정을 저장했어요.',
              tone: 'positive',
              dismissLabel: '공유 설정 알림 닫기',
            })}>공유 설정 저장</Button>
          </DialogBody>
        </Dialog>
      </DialogTrigger>
    </div>
  )
}

export function ToastPlayground() {
  return <FeedbackPlayground><ToastProvider><ToastButtons /></ToastProvider></FeedbackPlayground>
}
