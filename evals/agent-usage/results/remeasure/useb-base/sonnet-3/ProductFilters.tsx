import { useState } from 'react'
import { NumberField, RadioGroup, RadioOption, Switch } from '@canon/react'

export type SortOrder = 'featured' | 'newest' | 'price-asc' | 'price-desc'

export interface ProductFilterValues {
  minPrice: number | null
  maxPrice: number | null
  inStockOnly: boolean
  sort: SortOrder
}

// 상품 목록 갱신은 아직 stub이다.
function applyProductFilters(filters: ProductFilterValues) {}

export function ProductFilters() {
  const [filters, setFilters] = useState<ProductFilterValues>({
    minPrice: null,
    maxPrice: null,
    inStockOnly: false,
    sort: 'featured',
  })

  // 값이 바뀌면 곧바로 목록에 반영한다.
  function update(patch: Partial<ProductFilterValues>) {
    const next = { ...filters, ...patch }
    setFilters(next)
    applyProductFilters(next)
  }

  const usd: Intl.NumberFormatOptions = { style: 'currency', currency: 'USD' }

  return (
    <section>
      <h2>Filters</h2>
      <NumberField label="Minimum price" minValue={0} formatOptions={usd} value={filters.minPrice} onValueChange={(v) => update({ minPrice: v })} />
      <NumberField label="Maximum price" minValue={0} formatOptions={usd} value={filters.maxPrice} onValueChange={(v) => update({ maxPrice: v })} />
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
