import { useState } from 'react'
import { NumberField, Select, SelectItem, Switch } from '@canon/react'

type SortOrder = 'featured' | 'newest' | 'price-asc' | 'price-desc'

interface ProductFilterState {
  minPrice: number | null
  maxPrice: number | null
  inStockOnly: boolean
  sort: SortOrder
}

// 서버 호출은 아직 stub이다. 상품 목록에 필터를 적용한다.
async function applyProductFilters(filters: ProductFilterState) {}

const usd: Intl.NumberFormatOptions = { style: 'currency', currency: 'USD' }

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
      <h2>Filters</h2>
      <NumberField
        label="Minimum price"
        minValue={0}
        step={0.01}
        formatOptions={usd}
        value={filters.minPrice}
        onValueChange={(minPrice) => update({ minPrice })}
      />
      <NumberField
        label="Maximum price"
        minValue={0}
        step={0.01}
        formatOptions={usd}
        value={filters.maxPrice}
        onValueChange={(maxPrice) => update({ maxPrice })}
      />
      <Switch
        checked={filters.inStockOnly}
        onCheckedChange={(inStockOnly) => update({ inStockOnly })}
      >
        In stock only
      </Switch>
      <Select
        label="Sort by"
        value={filters.sort}
        onValueChange={(sort) => { if (sort !== null) update({ sort: sort as SortOrder }) }}
      >
        <SelectItem id="featured">Featured</SelectItem>
        <SelectItem id="newest">Newest</SelectItem>
        <SelectItem id="price-asc">Price: low to high</SelectItem>
        <SelectItem id="price-desc">Price: high to low</SelectItem>
      </Select>
    </section>
  )
}
