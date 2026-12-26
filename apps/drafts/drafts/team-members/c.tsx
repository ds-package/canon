import { Button, RadioGroup, RadioOption, TextField } from '@canon/react'
import { text, useWide, type DirectionMeta, type DirectionProps } from '../../src/kit'
import { ChangeRole, Identity, RemoveMember, ROLES, useInvite, useTeam, type Role } from './shared'

export const meta: DirectionMeta = {
  title: '권한 먼저',
  idea: '권한별로 묶어 각 권한이 무엇을 할 수 있는지 먼저 이해하고, 그 설명을 보며 초대합니다.',
  tradeoff: '특정 사람을 찾으려면 묶음을 훑어야 하고, 모바일에서는 초대 칸 아래로 내려가야 멤버가 보입니다.',
}

export default function RoleFirst({ state }: DirectionProps) {
  const wide = useWide()
  const { members, setRole, remove, invite } = useTeam(state)
  const form = useInvite(state, invite)

  return (
    <main style={{
      display: 'grid',
      gridTemplateColumns: wide ? '1fr 320px' : '1fr',
      alignItems: 'start',
      gap: 'var(--spacing-500)',
      maxWidth: 1040,
      margin: '0 auto',
      padding: wide ? 'var(--spacing-600) var(--spacing-300)' : 'var(--spacing-300) var(--spacing-200)',
    }}>
      <div style={{ display: 'grid', gap: 'var(--spacing-400)' }}>
        <h1 style={text('heading-24')}>권한별 멤버</h1>
        {ROLES.map((role) => {
          const group = members.filter((member) => member.role === role.id)
          return (
            <section key={role.id} aria-label={role.name}>
              <h2 style={text('heading-20')}>{role.name} {group.length}</h2>
              <p style={{ ...text('body-14'), color: 'var(--semantic-text-low)' }}>{role.description}</p>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, marginTop: 'var(--spacing-100)', borderTop: 'var(--border-width-default) solid var(--semantic-border-default)' }}>
                {group.map((member) => (
                  <li key={member.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-200)', padding: 'var(--spacing-150) 0' }}>
                    <Identity member={member} />
                    {member.id !== 'me' && (
                      <div style={{ display: 'flex', flex: 'none' }}>
                        <ChangeRole member={member} defaultOpen={state === 'role' && member.id === 'm1'} label="권한 바꾸기" onChange={(next) => setRole(member.id, next)} />
                        <RemoveMember member={member} defaultOpen={state === 'remove' && member.id === 'm1'} onRemove={() => remove(member.id)} />
                      </div>
                    )}
                  </li>
                ))}
                {group.length === 0 && <li style={{ ...text('body-14'), padding: 'var(--spacing-150) 0', color: 'var(--semantic-text-low)' }}>아직 없습니다.</li>}
              </ul>
            </section>
          )
        })}
      </div>
      <section aria-label="멤버 초대" style={{
        display: 'grid',
        gap: 'var(--spacing-250)',
        order: wide ? 0 : -1,
        padding: 'var(--spacing-250)',
        border: 'var(--border-width-default) solid var(--semantic-border-default)',
        borderRadius: 'var(--radius-2xl)',
      }}>
        <h2 style={text('heading-20')}>멤버 초대</h2>
        <TextField label="이메일" type="email" placeholder="name@example.com" value={form.email} onValueChange={form.setEmail}
          invalid={form.invalid} errorMessage="이메일 주소를 끝까지 입력해 주세요." />
        <RadioGroup label="권한" value={form.role} onValueChange={(role) => form.setRole(role as Role)}>
          {ROLES.map((role) => <RadioOption key={role.id} value={role.id} description={role.description}>{role.name}</RadioOption>)}
        </RadioGroup>
        <Button variant="primary" onPress={form.submit}>초대 보내기</Button>
      </section>
    </main>
  )
}
