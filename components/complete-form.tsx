'use client'

import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { markCompleted } from '@/app/actions'

export function CompleteForm({ id, suggested }: { id: string; suggested: number }) {
  const [state, formAction, pending] = useActionState(markCompleted, null)

  return (
    <form action={formAction} className="flex flex-col gap-1">
      <input type="hidden" name="id" value={id} />
      <div className="flex items-end gap-2">
        <div className="flex flex-col gap-1">
          <label htmlFor={`people-${id}`} className="text-xs font-medium text-muted-foreground">
            People served
          </label>
          <Input
            id={`people-${id}`}
            name="people_served"
            type="number"
            min={0}
            max={1000000}
            defaultValue={suggested}
            required
            className="h-9 w-28"
          />
        </div>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? 'Saving...' : 'Mark completed'}
        </Button>
      </div>
      {state?.error && (
        <p className="text-xs text-destructive" role="alert">
          {state.error}
        </p>
      )}
    </form>
  )
}
