import { useState } from 'react'
import { NumberField, RadioGroup, RadioOption, Switch } from '@canon/react'

type SortOrder = 'featured' | 'newest' | 'price-asc' | 'price-desc'

interface ProductFilterValues {
  minPrice: number | null
  maxPrice: number | null
  inStockOnly: boolean
  sort: SortOrder
}

// Server call is still a stub.
async function applyProductFilters(filters: ProductFilterValues) {}

// Every change applies right away. There is no apply button.
// In-stock-only applies immediately, so it is a Switch. Sort is a single choice among four options, so it is a RadioGroup.
export function ProductFilters() {
  const [filters, setFilters] = useState<ProductFilterValues>({
    minPrice: null,
    maxPrice: null,
    inStockOnly: false,
    sort: 'featured',
  })

  function update(patch: Partial<ProductFilterValues>) {
    const next = { ...filters, ...patch }
    setFilters(next)
    void applyProductFilters(next)
  }

  return (
    <section>
      <h2>Filters</h2>
      <NumberField
        label="Minimum price (USD)"
        minValue={0}
        formatOptions={{ style: 'currency', currency: 'USD' }}
        value={filters.minPrice}
        onValueChange={(v) => update({ minPrice: v === null ? null : Math.max(0, v) })}
      />
      <NumberField
        label="Maximum price (USD)"
        minValue={0}
        formatOptions={{ style: 'currency', currency: 'USD' }}
        value={filters.maxPrice}
        onValueChange={(v) => update({ maxPrice: v === null ? null : Math.max(0, v) })}
      />
      <Switch checked={filters.inStockOnly} onCheckedChange={(v) => update({ inStockOnly: v })}>
        In stock only
      </Switch>
      <RadioGroup
        label="Sort by"
        value={filters.sort}
        onValueChange={(v) => update({ sort: v as SortOrder })}
      >
        <RadioOption value="featured">Featured</RadioOption>
        <RadioOption value="newest">Newest</RadioOption>
        <RadioOption value="price-asc">Price: low to high</RadioOption>
        <RadioOption value="price-desc">Price: high to low</RadioOption>
      </RadioGroup>
    </section>
  )
}
