import { Logo } from './logo'

export function AuthFrame({
  title,
  description,
  children,
  wide,
}: {
  title: string
  description?: string
  children: React.ReactNode
  wide?: boolean
}) {
  return (
    <div className="flex min-h-dvh flex-col items-center gap-8 px-4 py-10">
      <Logo />
      <main className={`flex w-full flex-col gap-6 rounded-2xl border bg-card p-6 md:p-8 ${wide ? 'max-w-xl' : 'max-w-sm'}`}>
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-balance">{title}</h1>
          {description && <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>}
        </div>
        {children}
      </main>
    </div>
  )
}
