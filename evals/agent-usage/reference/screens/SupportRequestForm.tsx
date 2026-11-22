import { useState } from 'react'
import { Button, Select, SelectItem, TextArea } from '@canon/react'
export function SupportRequestForm() {
  const [type, setType] = useState<string | null>(null); const [body, setBody] = useState('')
  return <div>
    <Select label="문의 유형" placeholder="유형 선택" value={type} onValueChange={setType}>
      <SelectItem id="shipping">배송</SelectItem><SelectItem id="payment">결제</SelectItem><SelectItem id="account">계정</SelectItem><SelectItem id="etc">기타</SelectItem>
    </Select>
    <TextArea label="문의 내용" value={body} onValueChange={setBody} />
    <Button onPress={() => {}}>보내기</Button>
  </div>
}
