import { useState } from 'react'
import { NumberField, RadioGroup, RadioOption, Switch } from '@canon/react'

const SORT_ORDERS = ['featured', 'newest', 'price-asc', 'price-desc'] as const
type SortOrder = (typeof SORT_ORDERS)[number]

export interface ProductFilterState {
  minPrice: number | null
  maxPrice: number | null
  inStockOnly: boolean
  sort: SortOrder
}

// 서버 호출은 아직 stub이다.
async function applyProductFilters(filters: ProductFilterState) {}

const INITIAL_FILTERS: ProductFilterState = {
  minPrice: null,
  maxPrice: null,
  inStockOnly: false,
  sort: 'featured',
}

const USD = { style: 'currency', currency: 'USD' } as const

export function ProductFilters() {
  const [filters, setFilters] = useState<ProductFilterState>(INITIAL_FILTERS)

  // 바뀐 값은 바로 목록에 적용한다. 적용 버튼은 없다.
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
        formatOptions={USD}
        minValue={0}
        value={filters.minPrice}
        onValueChange={(minPrice) => update({ minPrice })}
      />
      <NumberField
        label="Maximum price"
        formatOptions={USD}
        minValue={0}
        value={filters.maxPrice}
        onValueChange={(maxPrice) => update({ maxPrice })}
      />
      <Switch
        checked={filters.inStockOnly}
        onCheckedChange={(inStockOnly) => update({ inStockOnly })}
      >
        In stock only
      </Switch>
      <RadioGroup
        label="Sort by"
        value={filters.sort}
        onValueChange={(next) => {
          const sort = SORT_ORDERS.find((order) => order === next)
          if (sort) update({ sort })
        }}
      >
        <RadioOption value="featured">Featured</RadioOption>
        <RadioOption value="newest">Newest</RadioOption>
        <RadioOption value="price-asc">Price: low to high</RadioOption>
        <RadioOption value="price-desc">Price: high to low</RadioOption>
      </RadioGroup>
    </section>
  )
}
