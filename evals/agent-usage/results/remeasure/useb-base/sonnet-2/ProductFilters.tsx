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

const usd: Intl.NumberFormatOptions = { style: 'currency', currency: 'USD' }

export function ProductFilters() {
  const [filters, setFilters] = useState<Filters>({ minPrice: null, maxPrice: null, inStockOnly: false, sort: 'featured' })

  // 바뀔 때마다 바로 목록에 반영한다.
  function update(patch: Partial<Filters>) {
    const next = { ...filters, ...patch }
    setFilters(next)
    applyFilters(next)
  }

  return (
    <section>
      <h2>Filters</h2>
      <NumberField label="Minimum price" value={filters.minPrice} onValueChange={(v) => update({ minPrice: v })} minValue={0} formatOptions={usd} />
      <NumberField label="Maximum price" value={filters.maxPrice} onValueChange={(v) => update({ maxPrice: v })} minValue={0} formatOptions={usd} />
      <Switch checked={filters.inStockOnly} onCheckedChange={(v) => update({ inStockOnly: v })}>In stock only</Switch>
      <RadioGroup label="Sort by" value={filters.sort} onValueChange={(v) => update({ sort: v as SortOrder })}>
        <RadioOption value="featured">Featured</RadioOption>
        <RadioOption value="newest">Newest</RadioOption>
        <RadioOption value="price-asc">Price: low to high</RadioOption>
        <RadioOption value="price-desc">Price: high to low</RadioOption>
      </RadioGroup>
    </section>
  )
}
