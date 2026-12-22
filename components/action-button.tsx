'use client'

import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import type { ActionState } from '@/app/actions'

type Props = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>
  id: string
  label: string
  pendingLabel?: string
  variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'destructive'
  extra?: Record<string, string>
  confirm?: string
}

export function ActionButton({ action, id, label, pendingLabel, variant = 'default', extra, confirm }: Props) {
  const [state, formAction, pending] = useActionState(action, null)

  return (
    <form
      action={formAction}
      className="flex flex-col gap-1"
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault()
      }}
    >
      <input type="hidden" name="id" value={id} />
      {extra && Object.entries(extra).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <Button type="submit" variant={variant} size="lg" disabled={pending}>
        {pending ? (pendingLabel ?? 'Working...') : label}
      </Button>
      {state?.error && (
        <p className="text-xs text-destructive" role="alert">
          {state.error}
        </p>
      )}
    </form>
  )
}
