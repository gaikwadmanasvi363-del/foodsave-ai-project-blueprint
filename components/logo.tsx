import Link from 'next/link'
import { Sprout } from 'lucide-react'

export function Logo({ href = '/' }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2 font-heading text-lg font-bold tracking-tight">
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Sprout className="size-5" aria-hidden="true" />
      </span>
      FoodSave<span className="text-primary">AI</span>
    </Link>
  )
}
