import { useState } from 'react'
import { NumberField, RadioGroup, RadioOption, Switch } from '@canon/react'

type SortOrder = 'featured' | 'newest' | 'price-asc' | 'price-desc'

interface ProductFilterValues {
  minPrice: number | null
  maxPrice: number | null
  inStockOnly: boolean
  sort: SortOrder
}

// 상품 목록 반영은 아직 stub이다.
function applyProductFilters(filters: ProductFilterValues) {}

export function ProductFilters() {
  const [filters, setFilters] = useState<ProductFilterValues>({
    minPrice: null,
    maxPrice: null,
    inStockOnly: false,
    sort: 'featured',
  })

  // 모든 변경을 즉시 목록에 반영한다(적용 버튼 없음).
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
        maxValue={filters.maxPrice ?? undefined}
        formatOptions={usd}
        value={filters.minPrice}
        onValueChange={(minPrice) => update({ minPrice })}
      />
      <NumberField
        label="Maximum price"
        minValue={filters.minPrice ?? 0}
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
