import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Clock, HandHeart, ShieldCheck, Store } from 'lucide-react'
import { Logo } from '@/components/logo'
import { buttonVariants } from '@/components/ui/button'
import { getCurrentUser } from '@/lib/session'

const STEPS = [
  {
    icon: Store,
    title: 'Donors post surplus in a minute',
    body: 'Restaurants, hotels, hostels and events list what is left, how much, and until when it is safe to eat.',
  },
  {
    icon: Clock,
    title: 'Ranked by urgency and distance',
    body: 'Every verified NGO sees food ranked by how soon it expires, whether it is in their city, and if it fits their capacity.',
  },
  {
    icon: HandHeart,
    title: 'Picked up, served, counted',
    body: 'One NGO claims it, picks it up and logs how many people were fed. Donors are notified at each step.',
  },
]

export default async function HomePage() {
  const { user } = await getCurrentUser()

  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Logo />
        <nav aria-label="Account" className="flex items-center gap-2">
          {user ? (
            <Link href="/dashboard" className={buttonVariants({ size: 'lg' })}>
              Open dashboard
            </Link>
          ) : (
            <>
              <Link href="/auth/login" className={buttonVariants({ variant: 'ghost', size: 'lg' })}>
                Sign in
              </Link>
              <Link href="/auth/sign-up" className={buttonVariants({ size: 'lg' })}>
                Get started
              </Link>
            </>
          )}
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-8 md:grid-cols-2 md:pt-16">
          <div className="flex flex-col gap-6">
            <p className="inline-flex w-fit items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
              <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
              Every listing has a freshness clock
            </p>
            <h1 className="text-5xl font-extrabold leading-none text-balance md:text-6xl">
              Good food should reach people, not the bin.
            </h1>
            <p className="max-w-lg text-lg leading-relaxed text-muted-foreground text-pretty">
              FoodSave AI matches surplus food from kitchens with verified NGOs nearby, and puts the most urgent
              donations first so nothing expires while waiting.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/auth/sign-up?role=donor" className={buttonVariants({ size: 'lg', className: 'h-11 px-5' })}>
                I have surplus food
                <ArrowRight data-icon="inline-end" aria-hidden="true" />
              </Link>
              <Link
                href="/auth/sign-up?role=ngo"
                className={buttonVariants({ size: 'lg', variant: 'outline', className: 'h-11 px-5' })}
              >
                I run an NGO
              </Link>
            </div>
          </div>

          <figure className="relative flex flex-col gap-3">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border">
              <Image
                src="/images/hero-handoff.png"
                alt="A chef handing sealed food containers and fresh bread to an NGO volunteer at a restaurant back door"
                fill
                priority
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-6 left-4 right-4 flex flex-col gap-2 rounded-2xl border bg-card p-4 md:left-auto md:w-72">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold">40 meals · Veg biryani</span>
                <span className="font-mono font-semibold text-urgent-foreground">2h 10m left</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <div className="h-full w-[38%] rounded-full bg-urgent" />
              </div>
              <p className="text-xs text-muted-foreground">Match 86% — expires soon · in Pune · fits your capacity</p>
            </div>
          </figure>
        </section>

        <section aria-labelledby="how" className="border-t bg-card">
          <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-16">
            <h2 id="how" className="text-3xl font-bold text-balance">
              From kitchen to community, in one flow
            </h2>
            <ol className="grid gap-6 md:grid-cols-3">
              {STEPS.map((s) => (
                <li key={s.title} className="flex flex-col gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <s.icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-lg font-semibold">{s.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                </li>
              ))}
            </ol>
            <p className="flex items-start gap-2 text-sm leading-relaxed text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              Donors declare food safety on every listing, NGOs are verified by an admin, and food is hidden the moment
              its safe-until time passes.
            </p>
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-6xl px-4 py-8 text-xs text-muted-foreground">
        FoodSave AI — reducing food waste, one pickup at a time.
      </footer>
    </div>
  )
}
