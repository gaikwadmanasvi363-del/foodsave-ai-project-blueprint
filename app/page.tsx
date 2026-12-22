
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  Clock3,
  Heart,
  Leaf,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
  Utensils,
  Recycle,
} from 'lucide-react'

import { Logo } from '@/components/logo'
import { buttonVariants } from '@/components/ui/button'
import { getCurrentUser } from '@/lib/session'

const features = [
  {
    icon: Clock3,
    title: 'Smart Food Tracking',
    description:
      'Monitor food freshness and collection deadlines to reduce unnecessary waste.',
  },
  {
    icon: Sparkles,
    title: 'AI-Powered Matching',
    description:
      'Connect available food with suitable NGOs based on location and capacity.',
  },
  {
    icon: MapPin,
    title: 'Nearby Food Discovery',
    description:
      'Help NGOs discover available food donations in their surrounding areas.',
  },
]

const steps = [
  {
    number: '01',
    title: 'Donate Surplus Food',
    description:
      'Restaurants and food businesses list their available surplus food.',
  },
  {
    number: '02',
    title: 'Smart NGO Matching',
    description:
      'The platform helps identify suitable NGOs for available donations.',
  },
  {
    number: '03',
    title: 'Deliver & Make Impact',
    description:
      'NGOs collect the food and help serve people in need.',
  },
]

export default async function HomePage() {
  const { user } = await getCurrentUser()

  return (
    <main className="min-h-screen overflow-hidden bg-[#F8FAF7] text-[#18382B]">

      {/* NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-green-100 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Logo />

          <nav className="hidden items-center gap-8 text-sm font-medium text-gray-600 md:flex">
            <Link href="#home" className="hover:text-green-700">Home</Link>
            <Link href="#features" className="hover:text-green-700">Features</Link>
            <Link href="#how-it-works" className="hover:text-green-700">How it works</Link>
            <Link href="#impact" className="hover:text-green-700">Our mission</Link>
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <Link href="/dashboard" className={buttonVariants({ size: 'lg' })}>
                Dashboard <ArrowRight className="ml-2 size-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className={buttonVariants({
                    variant: 'ghost',
                    size: 'lg',
                  })}
                >
                  Login
                </Link>
                <Link
                  href="/auth/sign-up"
                  className={buttonVariants({ size: 'lg' })}
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* HERO */}
      <section id="home" className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-2 lg:px-8 lg:py-24">

        <div className="space-y-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-4 py-2 text-sm font-semibold text-green-800">
            <Leaf className="size-4" />
            Technology for a better tomorrow
          </div>

          <h1 className="max-w-2xl text-5xl font-extrabold leading-[1.08] tracking-tight md:text-6xl lg:text-7xl">
            Save Food.
            <span className="block text-green-700"> Share Hope.</span>
            <span className="block">Change Lives.</span>
          </h1>

          <p className="max-w-xl text-lg leading-8 text-gray-600">
            Every meal deserves a purpose. FoodSave AI connects food donors
            with NGOs through intelligent matching, making food redistribution
            easier, smarter and more meaningful.
          </p>

          <div className="flex flex-wrap gap-4">
            <Link
              href="/auth/sign-up?role=donor"
              className={buttonVariants({
                size: 'lg',
                className: 'h-12 rounded-xl px-6',
              })}
            >
              Donate Food <ArrowRight className="ml-2 size-4" />
            </Link>

            <Link
              href="/auth/sign-up?role=ngo"
              className={buttonVariants({
                variant: 'outline',
                size: 'lg',
                className: 'h-12 rounded-xl border-green-700 px-6 text-green-800',
              })}
            >
              Join as NGO
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-3 text-sm text-gray-600">
            <span className="flex items-center gap-2">
              <ShieldCheck className="size-5 text-green-700" />
              Verified organizations
            </span>
            <span className="flex items-center gap-2">
              <Heart className="size-5 text-green-700" />
              Community driven
            </span>
          </div>
        </div>

        {/* HERO IMAGE */}
        <div className="relative mx-auto w-full max-w-xl">
          <div className="absolute -inset-5 rounded-[3rem] bg-green-200/40 blur-3xl" />

          <div className="relative overflow-hidden rounded-[2rem] border border-green-100 bg-white p-3 shadow-2xl shadow-green-900/10">
            <div className="relative aspect-[4/4] overflow-hidden rounded-[1.5rem]">
              <Image
                src="/images/hero-handoff.png"
                alt="Food being donated to help the community"
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>

            <div className="absolute bottom-7 left-7 right-7 rounded-2xl border border-white/70 bg-white/95 p-4 shadow-lg backdrop-blur">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-green-100 p-3 text-green-700">
                    <Utensils className="size-5" />
                  </div>
                  <div>
                    <p className="font-bold">Food Rescue Mission</p>
                    <p className="text-xs text-gray-500">
                      Every donation matters
                    </p>
                  </div>
                </div>
                <Heart className="size-6 fill-green-600 text-green-600" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* IMPACT MESSAGE */}
      <section id="impact" className="border-y border-green-100 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:grid-cols-3 lg:px-8">
          <div className="flex items-center gap-4">
            <Users className="size-9 text-green-700" />
            <div>
              <h3 className="font-bold">Stronger Communities</h3>
              <p className="text-sm text-gray-500">Connecting people through food.</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Recycle className="size-9 text-green-700" />
            <div>
              <h3 className="font-bold">Less Food Waste</h3>
              <p className="text-sm text-gray-500">Giving surplus food a purpose.</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Heart className="size-9 text-green-700" />
            <div>
              <h3 className="font-bold">More Meals Shared</h3>
              <p className="text-sm text-gray-500">Making food redistribution easier.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-green-700">
            What makes us different
          </p>
          <h2 className="text-4xl font-bold tracking-tight md:text-5xl">
            Smarter Food Rescue
          </h2>
          <p className="mt-4 leading-7 text-gray-600">
            One connected platform. Better coordination. A meaningful impact.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.title}
              className="rounded-3xl border border-green-100 bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-green-900/10"
            >
              <div className="mb-6 inline-flex rounded-2xl bg-green-50 p-4 text-green-700">
                <feature.icon className="size-7" />
              </div>
              <h3 className="mb-3 text-xl font-bold">{feature.title}</h3>
              <p className="leading-7 text-gray-600">{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="bg-[#EAF4EB] py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mb-12 max-w-2xl">
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-green-700">
              Simple process
            </p>
            <h2 className="text-4xl font-bold md:text-5xl">
              From surplus to someone&apos;s next meal.
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <article
                key={step.number}
                className="rounded-3xl border border-green-100 bg-white p-8"
              >
                <span className="mb-8 block text-4xl font-extrabold text-green-200">
                  {step.number}
                </span>
                <h3 className="mb-3 text-xl font-bold">{step.title}</h3>
                <p className="leading-7 text-gray-600">{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 py-20">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#145C3D] px-7 py-14 text-center text-white md:px-16">
          <Leaf className="mx-auto mb-5 size-10 text-green-200" />
          <h2 className="text-4xl font-bold md:text-5xl">
            Be part of the change.
          </h2>
          <p className="mx-auto mt-5 max-w-xl leading-7 text-green-100">
            Whether you have surplus food or want to help distribute it,
            there is a place for you in this mission.
          </p>
          <Link
            href="/auth/sign-up"
            className="mt-8 inline-flex h-12 items-center rounded-xl bg-white px-7 font-bold text-green-800 transition hover:bg-green-50"
          >
            Join FoodSave AI <ArrowRight className="ml-2 size-4" />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-green-100 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 px-5 py-8 md:flex-row md:items-center lg:px-8">
          <div>
            <Logo />
            <p className="mt-2 text-sm text-gray-500">
              Turning surplus food into smiles.
            </p>
          </div>
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} FoodSave AI. All rights reserved.
          </p>
        </div>
      </footer>

    </main>
  )
}
