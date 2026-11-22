import { useState } from 'react'
import { NumberField, RadioGroup, RadioOption, Switch } from '@canon/react'

export type ProductSort = 'featured' | 'newest' | 'price-asc' | 'price-desc'

export interface ProductFilterValues {
  minPrice: number | null
  maxPrice: number | null
  inStockOnly: boolean
  sort: ProductSort
}

// 상품 목록에 필터를 적용하는 호출은 아직 stub이다.
function applyProductFilters(filters: ProductFilterValues) {}

export function ProductFilters() {
  const [filters, setFilters] = useState<ProductFilterValues>({
    minPrice: null,
    maxPrice: null,
    inStockOnly: false,
    sort: 'featured',
  })

  // 값이 바뀔 때마다 바로 목록에 적용한다.
  function update(patch: Partial<ProductFilterValues>) {
    const next = { ...filters, ...patch }
    setFilters(next)
    applyProductFilters(next)
  }

  const usd = { style: 'currency', currency: 'USD' } as const

  return (
    <section>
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
      <RadioGroup label="Sort by" value={filters.sort} onValueChange={(sort) => update({ sort: sort as ProductSort })}>
        <RadioOption value="featured">Featured</RadioOption>
        <RadioOption value="newest">Newest</RadioOption>
        <RadioOption value="price-asc">Price: low to high</RadioOption>
        <RadioOption value="price-desc">Price: high to low</RadioOption>
      </RadioGroup>
    </section>
  )
}
