import { useState } from 'react'
import { NumberField, Select, SelectItem, Switch } from '@canon/react'

export type SortOrder = 'featured' | 'newest' | 'price-asc' | 'price-desc'

export interface ProductFilterValues {
  minPrice: number | null
  maxPrice: number | null
  inStockOnly: boolean
  sort: SortOrder
}

interface ProductFiltersProps {
  onChange: (filters: ProductFilterValues) => void
}

const SORT_LABELS: Record<SortOrder, string> = {
  featured: 'Featured',
  newest: 'Newest',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
}

const INITIAL: ProductFilterValues = {
  minPrice: null,
  maxPrice: null,
  inStockOnly: false,
  sort: 'featured',
}

export function ProductFilters({ onChange }: ProductFiltersProps) {
  const [filters, setFilters] = useState<ProductFilterValues>(INITIAL)

  // 모든 변경은 바로 목록에 적용한다. 적용 버튼은 없다.
  function update(patch: Partial<ProductFilterValues>) {
    const next = { ...filters, ...patch }
    setFilters(next)
    onChange(next)
  }

  const rangeInvalid = filters.minPrice !== null && filters.maxPrice !== null && filters.maxPrice < filters.minPrice

  return (
    <section aria-label="Product filters">
      <h2>Filters</h2>
      <NumberField
        label="Minimum price (USD)"
        minValue={0}
        step={1}
        formatOptions={{ style: 'currency', currency: 'USD' }}
        value={filters.minPrice}
        onValueChange={(minPrice) => update({ minPrice })}
      />
      <NumberField
        label="Maximum price (USD)"
        minValue={0}
        step={1}
        formatOptions={{ style: 'currency', currency: 'USD' }}
        value={filters.maxPrice}
        onValueChange={(maxPrice) => update({ maxPrice })}
        invalid={rangeInvalid}
        errorMessage="Maximum price must be at least the minimum price."
      />
      <Switch checked={filters.inStockOnly} onCheckedChange={(inStockOnly) => update({ inStockOnly })}>
        In stock only
      </Switch>
      <Select
        label="Sort by"
        value={filters.sort}
        onValueChange={(next) => {
          if (next) update({ sort: next as SortOrder })
        }}
      >
        {(Object.keys(SORT_LABELS) as SortOrder[]).map((id) => (
          <SelectItem key={id} id={id}>{SORT_LABELS[id]}</SelectItem>
        ))}
      </Select>
    </section>
  )
}
