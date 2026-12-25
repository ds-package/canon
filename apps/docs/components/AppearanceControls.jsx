'use client'

import { SegmentedControl, SegmentedControlOption } from '@canon/react'
import { useEffect, useState } from 'react'

import { appearanceOptions, applyAppearance } from '../lib/appearance.mjs'

function AppearanceControl({ axis, label }) {
  const options = appearanceOptions[axis]
  const [value, setValue] = useState(Object.keys(options)[0])

  useEffect(() => {
    const applied = document.documentElement.dataset[axis]
    if (Object.hasOwn(options, applied)) setValue(applied)
  }, [axis, options])

  function changeValue(nextValue) {
    setValue(nextValue)
    applyAppearance(axis, nextValue)
    try {
      localStorage.setItem(`canon-docs-${axis}`, nextValue)
    } catch {
      // 저장소에 접근할 수 없어도 현재 페이지에서는 전환할 수 있다.
    }
  }

  return (
    <SegmentedControl aria-label={label} size="sm" value={value} onValueChange={changeValue}>
      {Object.entries(options).map(([key, name]) => (
        <SegmentedControlOption key={key} value={key}>{name}</SegmentedControlOption>
      ))}
    </SegmentedControl>
  )
}

export function AppearanceControls() {
  return (
    <div className="appearance-controls">
      <AppearanceControl axis="theme" label="테마" />
      <AppearanceControl axis="shape" label="모서리 모양" />
    </div>
  )
}
