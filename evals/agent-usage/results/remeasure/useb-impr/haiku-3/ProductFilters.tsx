import { useState } from 'react'
import { NumberField, RadioGroup, RadioOption, Switch } from '@canon/react'

export type SortOrder = 'featured' | 'newest' | 'price-asc' | 'price-desc'

export interface ProductFilterValues {
  minPrice: number | null
  maxPrice: number | null
  inStockOnly: boolean
  sort: SortOrder
}

interface ProductFiltersProps {
  // 값이 바뀔 때마다 바로 호출된다. 적용 버튼은 없다.
  onChange?: (filters: ProductFilterValues) => void
}

export function ProductFilters({ onChange }: ProductFiltersProps) {
  const [filters, setFilters] = useState<ProductFilterValues>({
    minPrice: null,
    maxPrice: null,
    inStockOnly: false,
    sort: 'featured',
  })

  function update(patch: Partial<ProductFilterValues>) {
    const next = { ...filters, ...patch }
    setFilters(next)
    onChange?.(next)
  }

  return (
    <section>
      <NumberField
        label="Minimum price"
        minValue={0}
        formatOptions={{ style: 'currency', currency: 'USD' }}
        value={filters.minPrice}
        onValueChange={(v) => update({ minPrice: v })}
      />
      <NumberField
        label="Maximum price"
        minValue={0}
        formatOptions={{ style: 'currency', currency: 'USD' }}
        value={filters.maxPrice}
        onValueChange={(v) => update({ maxPrice: v })}
      />
      <Switch checked={filters.inStockOnly} onCheckedChange={(v) => update({ inStockOnly: v })}>
        In stock only
      </Switch>
      <RadioGroup label="Sort by" value={filters.sort} onValueChange={(v) => update({ sort: v as SortOrder })}>
        <RadioOption value="featured">Featured</RadioOption>
        <RadioOption value="newest">Newest</RadioOption>
        <RadioOption value="price-asc">Price: low to high</RadioOption>
        <RadioOption value="price-desc">Price: high to low</RadioOption>
      </RadioGroup>
    </section>
  )
}
