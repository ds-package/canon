import { Button, Select, SelectItem, TextField } from '@canon/react'
import { text, useWide, type DirectionMeta, type DirectionProps } from '../../src/kit'
import { ChangeRole, Identity, RemoveMember, ROLES, useInvite, useTeam, type Role } from './shared'

export const meta: DirectionMeta = {
  title: '초대 먼저',
  idea: '초대 칸을 맨 위에 펼쳐 두어 여러 명을 이어서 초대합니다. 목록은 읽기 위주입니다.',
  tradeoff: '초대가 끝난 팀에서도 입력 칸이 큰 자리를 차지하고, 권한 이름을 눌러 바꿀 수 있다는 것이 잘 드러나지 않습니다.',
}

const roleName = (id: Role) => ROLES.find((role) => role.id === id)?.name ?? id

export default function InviteFirst({ state }: DirectionProps) {
  const wide = useWide()
  const { members, setRole, remove, invite } = useTeam(state)
  const form = useInvite(state, invite)

  return (
    <main style={{ maxWidth: 840, margin: '0 auto', padding: wide ? 'var(--spacing-600) var(--spacing-300)' : 'var(--spacing-300) var(--spacing-200)' }}>
      <h1 style={text('heading-24')}>함께 쓸 사람을 초대하세요</h1>
      <section aria-label="멤버 초대" style={{
        display: 'grid',
        gridTemplateColumns: wide ? '1fr 180px auto' : '1fr',
        alignItems: wide && !form.invalid ? 'end' : 'start',
        gap: 'var(--spacing-200)',
        marginTop: 'var(--spacing-300)',
        padding: 'var(--spacing-250)',
        borderRadius: 'var(--radius-2xl)',
        background: 'var(--semantic-surface-tinted)',
      }}>
        <TextField label="이메일" type="email" size="lg" placeholder="name@example.com" value={form.email} onValueChange={form.setEmail}
          invalid={form.invalid} errorMessage="이메일 주소를 끝까지 입력해 주세요." />
        <Select label="권한" size="lg" value={form.role} onValueChange={(role) => role && form.setRole(role as Role)}>
          {ROLES.map((role) => <SelectItem key={role.id} id={role.id}>{role.name}</SelectItem>)}
        </Select>
        <div style={{ display: 'grid', paddingTop: wide && form.invalid ? 'var(--spacing-300)' : 0 }}>
          <Button variant="primary" onPress={form.submit}>초대 보내기</Button>
        </div>
      </section>
      <h2 style={{ ...text('label-16-semibold'), marginTop: 'var(--spacing-400)' }}>지금 멤버 {members.length}명</h2>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, marginTop: 'var(--spacing-100)' }}>
        {members.map((member) => (
          <li key={member.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-200)', padding: 'var(--spacing-150) 0' }}>
            <Identity member={member} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-100)', flex: 'none' }}>
              {member.id === 'me'
                ? <span style={{ ...text('body-14'), color: 'var(--semantic-text-low)' }}>{roleName(member.role)}</span>
                : <ChangeRole member={member} defaultOpen={state === 'role' && member.id === 'm1'} label={roleName(member.role)} onChange={(role) => setRole(member.id, role)} />}
              {member.id !== 'me' && <RemoveMember member={member} defaultOpen={state === 'remove' && member.id === 'm1'} onRemove={() => remove(member.id)} />}
            </div>
          </li>
        ))}
      </ul>
    </main>
  )
}
