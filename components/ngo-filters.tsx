import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { fieldClass, selectClass } from '@/lib/form-styles'
import { CATEGORY_LABELS } from '@/lib/types'

export function NgoFilters({ category, city, sort }: { category?: string; city: string; sort: string }) {
  return (
    <form method="get" action="/ngo" className="flex flex-wrap items-end gap-3 rounded-2xl border bg-card p-4">
      <div className={`${fieldClass} w-40`}>
        <Label htmlFor="f-category">Category</Label>
        <select id="f-category" name="category" defaultValue={category ?? ''} className={selectClass}>
          <option value="">All</option>
          {Object.entries(CATEGORY_LABELS).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </div>
      <div className={`${fieldClass} w-40`}>
        <Label htmlFor="f-city">City</Label>
        <Input id="f-city" name="city" defaultValue={city} maxLength={80} placeholder="Any" />
      </div>
      <div className={`${fieldClass} w-40`}>
        <Label htmlFor="f-sort">Sort by</Label>
        <select id="f-sort" name="sort" defaultValue={sort} className={selectClass}>
          <option value="recommended">Recommended</option>
          <option value="deadline">Expiring first</option>
          <option value="newest">Newest</option>
        </select>
      </div>
      <Button type="submit" size="lg" variant="secondary">
        Apply
      </Button>
    </form>
  )
}
