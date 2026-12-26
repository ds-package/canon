'use client'

import { useState } from 'react'
import {
  Checkbox, NumberField, RadioGroup, RadioOption, Select, SelectItem,
  Stack, Switch, TextArea, TextField,
} from '@canon/react'
import { inputSizes, inputStates } from '../lib/form-controls-playground.mjs'

function FormPreview({ name, children }) {
  return (
    <section className="playground" aria-label="Playground">
      <h2>Playground</h2>
      <div className="playground-preview">
        <div className={`playground-preview-stage playground-${name}-stage`}>{children}</div>
      </div>
    </section>
  )
}

export function CheckboxPlayground() {
  return (
    <FormPreview name="checkbox">
      <Stack gap="150">
        <Checkbox name="terms" value="accepted" required>Accept the terms</Checkbox>
        <Checkbox defaultChecked>선택됨</Checkbox>
        <Checkbox indeterminate>일부 선택</Checkbox>
        <Checkbox disabled>비활성</Checkbox>
        <Checkbox invalid errorMessage="약관을 확인해 주세요.">오류</Checkbox>
      </Stack>
    </FormPreview>
  )
}

export function RadioGroupPlayground() {
  return (
    <FormPreview name="radio-group">
      <Stack gap="200">
        <RadioGroup label="Plan" name="plan" defaultValue="free">
          <RadioOption value="free">Free</RadioOption>
          <RadioOption value="pro">Pro</RadioOption>
        </RadioGroup>
        <RadioGroup label="요금제 · 가로 배치" orientation="horizontal" invalid errorMessage="요금제를 골라 주세요.">
          <RadioOption value="free">Free</RadioOption>
          <RadioOption value="pro" disabled>Pro</RadioOption>
        </RadioGroup>
      </Stack>
    </FormPreview>
  )
}

export function SwitchPlayground() {
  return (
    <FormPreview name="switch">
      <Stack gap="150">
        <Switch name="notifications" value="enabled">Notifications</Switch>
        <Switch defaultChecked>켜짐</Switch>
        <Switch disabled>비활성</Switch>
        <Switch defaultChecked readOnly>읽기 전용</Switch>
      </Stack>
    </FormPreview>
  )
}

function SizedInputPreview({ name, allowReadOnly = true, children }) {
  const [size, setSize] = useState('md')
  const [state, setState] = useState('basic')
  const { props } = inputStates[state]

  return (
    <FormPreview name={name}>
      <div className="playground-input-example">
        <div className="playground-controls">
          <label>
            크기
            <select value={size} onChange={(event) => setSize(event.target.value)}>
              {inputSizes.map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>
          <label>
            상태
            <select value={state} onChange={(event) => setState(event.target.value)}>
              {Object.entries(inputStates)
                .filter(([option]) => allowReadOnly || option !== 'readOnly')
                .map(([option, { label: title }]) => <option key={option} value={option}>{title}</option>)}
            </select>
          </label>
        </div>
        {children({ size, ...props })}
      </div>
    </FormPreview>
  )
}

export function SelectPlayground() {
  return (
    <SizedInputPreview name="select" allowReadOnly={false}>
      {(props) => (
        <Select label="Fruit" name="fruit" defaultValue="apple" {...props}>
          <SelectItem id="apple">Apple</SelectItem>
          <SelectItem id="banana">Banana</SelectItem>
        </Select>
      )}
    </SizedInputPreview>
  )
}

export function TextFieldPlayground() {
  return (
    <SizedInputPreview name="text-field">
      {(props) => <TextField label="Email" name="email" type="email" autoComplete="email" required {...props} />}
    </SizedInputPreview>
  )
}

export function TextAreaPlayground() {
  return (
    <SizedInputPreview name="text-area">
      {(props) => <TextArea label="Message" name="message" rows={4} required {...props} />}
    </SizedInputPreview>
  )
}

export function NumberFieldPlayground() {
  return (
    <SizedInputPreview name="number-field">
      {(props) => <NumberField label="Budget" name="budget" minValue={0} maxValue={10000} step={100} formatOptions={{ style: 'currency', currency: 'USD' }} {...props} />}
    </SizedInputPreview>
  )
}
