import { useState } from 'react'
import { Button, Dialog, DialogBody, DialogClose, DialogDescription, DialogFooter, DialogTitle, DialogTrigger, Select, SelectItem, TextField } from '@canon/react'
import { text, useWide, type DirectionMeta, type DirectionProps } from '../../src/kit'
import { Identity, RemoveMember, ROLES, useInvite, useTeam, type Role } from './shared'

export const meta: DirectionMeta = {
  title: '목록 먼저',
  idea: '누가 어떤 권한인지 바로 보이고, 줄에서 권한을 바꿉니다. 초대는 창으로 엽니다.',
  tradeoff: '초대할 때 한 번 더 눌러야 하고, 줄마다 컨트롤이 있어 화면이 바빠 보입니다.',
}

export default function ListFirst({ state }: DirectionProps) {
  const wide = useWide()
  const { members, setRole, remove, invite } = useTeam(state)
  const [open, setOpen] = useState(state === 'error')
  const form = useInvite(state, invite)

  return (
    <main style={{ maxWidth: 840, margin: '0 auto', padding: wide ? 'var(--spacing-600) var(--spacing-300)' : 'var(--spacing-300) var(--spacing-200)' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-200)' }}>
        <div>
          <h1 style={text('heading-24')}>멤버</h1>
          <p style={{ ...text('body-14'), color: 'var(--semantic-text-low)' }}>{members.length}명</p>
        </div>
        <DialogTrigger open={open} onOpenChange={setOpen}>
          <Button variant="primary" size="md">초대하기</Button>
          <Dialog>
            <DialogTitle>멤버 초대</DialogTitle>
            <DialogDescription>초대를 수락하면 팀 문서를 볼 수 있습니다.</DialogDescription>
            <DialogBody>
              <div style={{ display: 'grid', gap: 'var(--spacing-200)' }}>
                <TextField label="이메일" type="email" placeholder="name@example.com" value={form.email} onValueChange={form.setEmail}
                  invalid={form.invalid} errorMessage="이메일 주소를 끝까지 입력해 주세요." />
                <Select label="권한" value={form.role} onValueChange={(role) => role && form.setRole(role as Role)}>
                  {ROLES.map((role) => <SelectItem key={role.id} id={role.id}>{role.name}</SelectItem>)}
                </Select>
              </div>
            </DialogBody>
            <DialogFooter>
              <DialogClose>취소</DialogClose>
              <Button variant="primary" onPress={() => { if (form.submit()) setOpen(false) }}>초대 보내기</Button>
            </DialogFooter>
          </Dialog>
        </DialogTrigger>
      </header>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, marginTop: 'var(--spacing-300)' }}>
        {members.map((member) => (
          <li key={member.id} style={{
            display: 'grid',
            gridTemplateColumns: wide ? '1fr 160px 88px' : '1fr auto',
            alignItems: 'end',
            gap: 'var(--spacing-150)',
            padding: 'var(--spacing-200) 0',
            borderTop: 'var(--border-width-default) solid var(--semantic-border-default)',
          }}>
            <div style={{ gridColumn: wide ? 'auto' : '1 / -1' }}><Identity member={member} /></div>
            <div style={{ gridColumn: !wide && member.id === 'me' ? '1 / -1' : 'auto' }}>
              <Select label="권한" size="sm" value={member.role} disabled={member.id === 'me'} onValueChange={(role) => role && setRole(member.id, role as Role)}>
                {ROLES.map((role) => <SelectItem key={role.id} id={role.id}>{role.name}</SelectItem>)}
              </Select>
            </div>
            {member.id !== 'me' && <RemoveMember member={member} defaultOpen={state === 'remove' && member.id === 'm1'} onRemove={() => remove(member.id)} />}
          </li>
        ))}
      </ul>
      {members.length === 1 && (
        <p style={{ ...text('body-14'), color: 'var(--semantic-text-low)' }}>아직 혼자입니다. 함께 쓸 사람을 초대해 보세요.</p>
      )}
    </main>
  )
}
