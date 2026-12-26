// 날짜는 'YYYY-MM-DD' 문자열로 다룬다. 문자열끼리 비교하면 날짜 순서와 같다.
export const NAMES = ['일', '월', '화', '수', '목', '금', '토']

export const at = (day: string) => new Date(`${day}T00:00:00Z`)
export const iso = (date: Date) => date.toISOString().slice(0, 10)

export const shift = (day: string, amount: number) => { const date = at(day); date.setUTCDate(date.getUTCDate() + amount); return iso(date) }
export const short = (day: string) => NAMES[at(day).getUTCDay()]
export const dateOf = (day: string) => Number(day.slice(8))
export const monthOf = (day: string) => Number(day.slice(5, 7))
export const say = (day: string) => `${monthOf(day)}월 ${dateOf(day)}일 ${short(day)}요일`
export const between = (from: string, to: string) => Math.round((at(to).getTime() - at(from).getTime()) / 86_400_000)
/** 그 주의 월요일이다. */
export const weekStart = (day: string) => shift(day, -((at(day).getUTCDay() + 6) % 7))
export const shiftMonth = (month: string, amount: number) => { const date = at(`${month}-01`); date.setUTCMonth(date.getUTCMonth() + amount); return iso(date).slice(0, 7) }
/** 한 달을 월요일부터 시작하는 주로 나눈다. 다른 달의 날도 자리를 채운다. */
export function weeksOf(month: string) {
  const end = shift(`${shiftMonth(month, 1)}-01`, -1)
  const weeks: string[][] = []
  for (let day = weekStart(`${month}-01`); day <= end; day = shift(day, 7)) weeks.push(Array.from({ length: 7 }, (_, index) => shift(day, index)))
  return weeks
}
