import { useState } from 'react'
import { NumberField, Select, SelectItem, Switch } from '@canon/react'

export type SortOrder = 'featured' | 'newest' | 'price-asc' | 'price-desc'

export interface ProductFilterState {
  minPrice: number | null
  maxPrice: number | null
  inStockOnly: boolean
  sort: SortOrder
}

// 서버 호출은 아직 stub이다. 필터가 바뀔 때마다 목록 조회에 쓴다.
async function applyProductFilters(state: ProductFilterState) {}

export function ProductFilters() {
  const [filters, setFilters] = useState<ProductFilterState>({
    minPrice: null,
    maxPrice: null,
    inStockOnly: false,
    sort: 'featured',
  })

  function update(patch: Partial<ProductFilterState>) {
    const next = { ...filters, ...patch }
    setFilters(next)
    void applyProductFilters(next)
  }

  return (
    <section>
      <NumberField
        label="Minimum price"
        minValue={0}
        formatOptions={{ style: 'currency', currency: 'USD' }}
        value={filters.minPrice}
        onValueChange={(next) => update({ minPrice: next })}
      />
      <NumberField
        label="Maximum price"
        minValue={0}
        formatOptions={{ style: 'currency', currency: 'USD' }}
        value={filters.maxPrice}
        onValueChange={(next) => update({ maxPrice: next })}
      />
      <Switch
        checked={filters.inStockOnly}
        onCheckedChange={(next) => update({ inStockOnly: next })}
      >
        In stock only
      </Switch>
      <Select
        label="Sort by"
        value={filters.sort}
        onValueChange={(next) => {
          if (next !== null) update({ sort: next as SortOrder })
        }}
      >
        <SelectItem id="featured">Featured</SelectItem>
        <SelectItem id="newest">Newest</SelectItem>
        <SelectItem id="price-asc">Price: low to high</SelectItem>
        <SelectItem id="price-desc">Price: high to low</SelectItem>
      </Select>
    </section>
  )
}
