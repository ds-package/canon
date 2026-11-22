import { useState } from 'react'
import { NumberField, RadioGroup, RadioOption, Switch } from '@canon/react'

type SortOrder = 'featured' | 'newest' | 'price-asc' | 'price-desc'

interface Filters {
  minPrice: number | null
  maxPrice: number | null
  inStockOnly: boolean
  sort: SortOrder
}

// 상품 목록 갱신은 아직 stub이다.
function applyFilters(filters: Filters) {}

const stack = { display: 'flex', flexDirection: 'column', gap: 16 } as const
const usd = { style: 'currency', currency: 'USD' } as const

export function ProductFilters() {
  const [filters, setFilters] = useState<Filters>({
    minPrice: null,
    maxPrice: null,
    inStockOnly: false,
    sort: 'featured',
  })

  // 바꾼 값은 버튼 없이 바로 목록에 적용한다.
  function update(patch: Partial<Filters>) {
    const next = { ...filters, ...patch }
    setFilters(next)
    applyFilters(next)
  }

  return (
    <section style={stack}>
      <h2>Filters</h2>
      <NumberField
        label="Minimum price"
        minValue={0}
        formatOptions={usd}
        value={filters.minPrice}
        onValueChange={(minPrice) => update({ minPrice })}
      />
      <NumberField
        label="Maximum price"
        minValue={0}
        formatOptions={usd}
        value={filters.maxPrice}
        onValueChange={(maxPrice) => update({ maxPrice })}
      />
      <Switch checked={filters.inStockOnly} onCheckedChange={(inStockOnly) => update({ inStockOnly })}>
        In stock only
      </Switch>
      <RadioGroup label="Sort by" value={filters.sort} onValueChange={(sort) => update({ sort: sort as SortOrder })}>
        <RadioOption value="featured">Featured</RadioOption>
        <RadioOption value="newest">Newest</RadioOption>
        <RadioOption value="price-asc">Price: low to high</RadioOption>
        <RadioOption value="price-desc">Price: high to low</RadioOption>
      </RadioGroup>
    </section>
  )
}
