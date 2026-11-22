import { useState } from 'react'
import { NumberField, Select, SelectItem, Switch } from '@canon/react'
const usd = { style: 'currency', currency: 'USD' } as const
export function ProductFilters() {
  const [min, setMin] = useState<number | null>(null); const [max, setMax] = useState<number | null>(null)
  const [inStock, setInStock] = useState(false); const [sort, setSort] = useState<string | null>('featured')
  return <section>
    <NumberField label="Minimum price" minValue={0} formatOptions={usd} value={min} onValueChange={setMin} />
    <NumberField label="Maximum price" minValue={0} formatOptions={usd} value={max} onValueChange={setMax} />
    <Switch checked={inStock} onCheckedChange={setInStock}>In stock only</Switch>
    <Select label="Sort by" value={sort} onValueChange={setSort}>
      <SelectItem id="featured">Featured</SelectItem><SelectItem id="newest">Newest</SelectItem><SelectItem id="price-asc">Price: low to high</SelectItem><SelectItem id="price-desc">Price: high to low</SelectItem>
    </Select>
  </section>
}
