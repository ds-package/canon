export const choiceSizes = ['sm', 'md', 'lg']

export const choiceExamples = {
  tabs: {
    name: 'Tabs',
    imports: 'Tab, TabList, TabPanel, Tabs',
    label: 'Project',
    items: [
      { id: 'overview', label: 'Overview', panel: 'Project details and recent activity.' },
      { id: 'reports', label: 'Reports', panel: 'Project reports.', disabled: true },
      { id: 'history', label: 'History', panel: 'Changes to this project.' },
    ],
  },
  'segmented-control': {
    name: 'SegmentedControl',
    imports: 'SegmentedControl, SegmentedControlOption',
    label: 'View',
    items: [
      { id: 'grid', label: 'Grid' },
      { id: 'map', label: 'Map', disabled: true },
      { id: 'list', label: 'List' },
    ],
  },
  'toggle-button': {
    name: 'ToggleButton',
    imports: 'ToggleButton',
    items: [
      { id: 'grid', label: 'Show grid', defaultChecked: true },
      { id: 'snap', label: 'Snap to grid' },
      { id: 'guides', label: 'Show guides', disabled: true },
      { id: 'rulers', label: 'Show rulers', disabled: true, defaultChecked: true },
    ],
  },
}

export function getChoicePlaygroundModel(component, size = 'md', dark = false) {
  const { name, imports, label, items } = choiceExamples[component]
  const sizeProp = size === 'md' ? '' : ` size="${size}"`
  const disabledProp = (item) => item.disabled ? ' disabled' : ''
  let markup

  if (component === 'tabs') {
    markup = [
      `<Tabs${sizeProp} defaultValue="${items[0].id}">`,
      `  <TabList aria-label="${label}">`,
      ...items.map((item) => `    <Tab id="${item.id}"${disabledProp(item)}>${item.label}</Tab>`),
      '  </TabList>',
      ...items.map((item) => `  <TabPanel id="${item.id}">${item.panel}</TabPanel>`),
      '</Tabs>',
    ]
  } else if (component === 'segmented-control') {
    markup = [
      `<SegmentedControl${sizeProp} aria-label="${label}" defaultValue="${items[0].id}">`,
      ...items.map((item) => `  <SegmentedControlOption value="${item.id}"${disabledProp(item)}>${item.label}</SegmentedControlOption>`),
      '</SegmentedControl>',
    ]
  } else {
    markup = [
      '<>',
      ...items.map((item) => `  <ToggleButton${sizeProp}${item.defaultChecked ? ' defaultChecked' : ''}${disabledProp(item)}>${item.label}</ToggleButton>`),
      '</>',
    ]
  }

  return {
    name,
    items,
    label,
    size,
    theme: dark ? 'dark' : 'light',
    jsx: [`import { ${imports} } from '@canon/react'`, '', ...markup].join('\n'),
  }
}
