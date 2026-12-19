import { useState } from 'react'
import { Button, Dialog, DialogBody, DialogClose, DialogDescription, DialogFooter, DialogTitle, DialogTrigger, RadioGroup, RadioOption } from '@canon/react'
import { Gap, text } from '../../src/kit'

export type Role = 'admin' | 'editor' | 'viewer'

export interface Member {
  id: string
  name: string
  email: string
  role: Role
  pending?: boolean
}

export const ROLES: { id: Role; name: string; description: string }[] = [
  { id: 'admin', name: '관리자', description: '멤버를 초대하고 내보냅니다.' },
  { id: 'editor', name: '편집자', description: '문서를 만들고 고칩니다.' },
  { id: 'viewer', name: '보기 전용', description: '문서를 읽기만 합니다.' },
]

const ME: Member = { id: 'me', name: '나', email: 'me@example.com', role: 'admin' }

const TEAM: Member[] = [
  ME,
  { id: 'm1', name: '멤버 하나', email: 'one@example.com', role: 'editor' },
  { id: 'm2', name: '멤버 둘', email: 'two@example.com', role: 'viewer' },
  { id: 'm3', name: '멤버 셋', email: 'three@example.com', role: 'editor', pending: true },
]

export function useTeam(state: string) {
  const [members, setMembers] = useState(state === 'empty' ? [ME] : TEAM)
  return {
    members,
    setRole: (id: string, role: Role) => setMembers((all) => all.map((member) => (member.id === id ? { ...member, role } : member))),
    remove: (id: string) => setMembers((all) => all.filter((member) => member.id !== id)),
    invite: (email: string, role: Role) => setMembers((all) => [...all, { id: email, name: email.split('@')[0], email, role, pending: true }]),
  }
}

/** 초대 입력값이다. `error` 상태에서는 형식이 틀린 이메일로 시작한다. */
export function useInvite(state: string, onInvite: (email: string, role: Role) => void) {
  const [email, setEmail] = useState(state === 'error' ? 'four@example' : '')
  const [role, setRole] = useState<Role>('editor')
  const [invalid, setInvalid] = useState(state === 'error')
  return {
    email,
    role,
    invalid,
    setRole,
    setEmail: (next: string) => { setEmail(next); setInvalid(false) },
    submit: () => {
      if (!/^\S+@\S+\.\S+$/.test(email)) { setInvalid(true); return false }
      onInvite(email, role)
      setEmail('')
      return true
    },
  }
}

export function PendingMark() {
  return (
    <Gap name="Badge" inline>
      <span style={{
        ...text('label-12'),
        padding: 'var(--spacing-025) var(--spacing-075)',
        borderRadius: 'var(--radius-sm)',
        background: 'var(--semantic-surface-tinted)',
        color: 'var(--semantic-text-low)',
        whiteSpace: 'nowrap',
      }}>수락 대기</span>
    </Gap>
  )
}

export function Identity({ member }: { member: Member }) {
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-025)', minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-100)' }}>
        <span style={text('label-16-strong')}>{member.name}</span>
        {member.pending && <PendingMark />}
      </div>
      <span style={{ ...text('body-14'), color: 'var(--semantic-text-low)', overflowWrap: 'anywhere' }}>{member.email}</span>
    </div>
  )
}

export function RemoveMember({ member, onRemove, defaultOpen = false }: { member: Member; onRemove: () => void; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <DialogTrigger open={open} onOpenChange={setOpen}>
      <Button variant="quiet" size="sm" aria-label={`${member.name} 내보내기`}>내보내기</Button>
      <Dialog>
        <DialogTitle>{member.name} 님을 내보낼까요?</DialogTitle>
        <DialogDescription>이 팀의 문서를 더 이상 볼 수 없습니다.</DialogDescription>
        <DialogFooter>
          <DialogClose>취소</DialogClose>
          <Button variant="destructive" onPress={() => { setOpen(false); onRemove() }}>내보내기</Button>
        </DialogFooter>
      </Dialog>
    </DialogTrigger>
  )
}

export function ChangeRole({ member, label, onChange, defaultOpen = false }: { member: Member; label: string; onChange: (role: Role) => void; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  const [role, setRole] = useState(member.role)
  return (
    <DialogTrigger open={open} onOpenChange={(next) => { setRole(member.role); setOpen(next) }}>
      <Button variant="quiet" size="sm" aria-label={`${member.name} 권한 바꾸기`}>{label}</Button>
      <Dialog>
        <DialogTitle>{member.name} 님의 권한</DialogTitle>
        <DialogDescription>저장하면 바로 적용됩니다.</DialogDescription>
        <DialogBody>
          <RadioGroup label="권한" value={role} onValueChange={(next) => setRole(next as Role)}>
            {ROLES.map((item) => <RadioOption key={item.id} value={item.id} description={item.description}>{item.name}</RadioOption>)}
          </RadioGroup>
        </DialogBody>
        <DialogFooter>
          <DialogClose>취소</DialogClose>
          <Button variant="primary" onPress={() => { setOpen(false); onChange(role) }}>저장</Button>
        </DialogFooter>
      </Dialog>
    </DialogTrigger>
  )
}
