import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  BarChart3,
  CheckCircle2,
  Shield,
  Bell,
  ArrowRight,
  Building2,
  Heart,
  Camera,
  TrendingUp,
  Globe,
} from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600">
                <BarChart3 className="h-5 w-5 text-white" />
              </div>
              ImpactTrace
            </Link>
            <div className="flex items-center gap-4">
              <Link href="/#how-it-works" className="hidden sm:block text-sm text-gray-600 hover:text-gray-900">
                How it works
              </Link>
              <Link href="/#pricing" className="hidden sm:block text-sm text-gray-600 hover:text-gray-900">
                Pricing
              </Link>
              <Link href="/login">
                <Button variant="ghost" size="sm">Log in</Button>
              </Link>
              <Link href="/signup">
                <Button size="sm">Get started free</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-50 to-white pt-20 pb-24 px-4">
        <div className="mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-1.5 text-sm text-emerald-700 font-medium mb-8">
            <Globe className="h-4 w-4" />
            Built for education &amp; infrastructure nonprofits in the US
          </div>

          <h1 className="text-5xl sm:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
            Show donors exactly<br />
            <span className="text-emerald-600">where their money goes</span>
          </h1>

          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            ImpactTrace gives nonprofits a milestone-based transparency platform. Donors see photo evidence
            and updates at every stage of your project — building the trust that drives repeat giving.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup">
              <Button size="xl" className="w-full sm:w-auto">
                Start for free
                <ArrowRight className="h-5 w-5 ml-1" />
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="xl" variant="outline" className="w-full sm:w-auto">
                I&apos;m a donor
                <Heart className="h-5 w-5 ml-1 text-red-400" />
              </Button>
            </Link>
          </div>

          <p className="text-sm text-gray-400 mt-5">
            No credit card required. 1 free campaign to start.
          </p>
        </div>
      </section>

      {/* Social proof numbers */}
      <section className="bg-white py-12 border-y border-gray-100">
        <div className="mx-auto max-w-4xl px-4 grid grid-cols-3 gap-6 text-center">
          <div>
            <p className="text-3xl font-extrabold text-gray-900">$557B</p>
            <p className="text-sm text-gray-500 mt-1">donated in the US annually</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-emerald-600">2%</p>
            <p className="text-sm text-gray-500 mt-1">platform fee — that&apos;s it</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-gray-900">1.8M</p>
            <p className="text-sm text-gray-500 mt-1">nonprofits in the US</p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24 px-4 bg-gray-50">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How ImpactTrace works</h2>
            <p className="text-gray-600 max-w-xl mx-auto">
              A simple 3-step flow that turns donor skepticism into donor loyalty.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-8">
            {[
              {
                step: "1",
                icon: <Building2 className="h-7 w-7 text-emerald-600" />,
                title: "Nonprofits create campaigns",
                description:
                  "Set up your project with a funding goal and concrete milestones — foundation laid, walls built, school opened. Define exactly where the money goes.",
              },
              {
                step: "2",
                icon: <Heart className="h-7 w-7 text-red-500" />,
                title: "Donors give with confidence",
                description:
                  "Donors see the milestone roadmap before they give. They donate securely via Stripe and get a tracked view of their specific contribution.",
              },
              {
                step: "3",
                icon: <Camera className="h-7 w-7 text-blue-600" />,
                title: "Evidence updates notify donors",
                description:
                  "When you complete a milestone, upload photos and a narrative. Every donor who contributed gets an email notification with the proof.",
              },
            ].map((item) => (
              <Card key={item.step} className="relative overflow-hidden">
                <CardContent className="p-6">
                  <div className="absolute top-4 right-4 text-4xl font-extrabold text-gray-100">
                    {item.step}
                  </div>
                  <div className="mb-4">{item.icon}</div>
                  <h3 className="font-bold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-4 bg-white">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Everything you need for transparent giving</h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: <TrendingUp className="h-5 w-5 text-emerald-600" />,
                title: "Milestone-based tracking",
                desc: "Break projects into stages with budgets and deadlines. Donors see real progress.",
              },
              {
                icon: <Camera className="h-5 w-5 text-emerald-600" />,
                title: "Photo evidence uploads",
                desc: "Upload photos and narratives when milestones are hit. Proof, not just promises.",
              },
              {
                icon: <Bell className="h-5 w-5 text-emerald-600" />,
                title: "Automatic donor notifications",
                desc: "Every donor is emailed when a milestone completes. No manual work needed.",
              },
              {
                icon: <Shield className="h-5 w-5 text-emerald-600" />,
                title: "Stripe-powered payments",
                desc: "Secure donations via Stripe Checkout. Funds go directly to your account.",
              },
              {
                icon: <Heart className="h-5 w-5 text-emerald-600" />,
                title: "Donor portal",
                desc: "Donors get a personal portal showing all their donations and milestone progress.",
              },
              {
                icon: <CheckCircle2 className="h-5 w-5 text-emerald-600" />,
                title: "Immutable evidence trail",
                desc: "All uploads are timestamped and permanent — a credible audit trail for donors.",
              },
            ].map((feature) => (
              <div key={feature.title} className="flex gap-3">
                <div className="mt-0.5 flex-shrink-0">{feature.icon}</div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">{feature.title}</h3>
                  <p className="text-sm text-gray-600">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 px-4 bg-gray-50">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Simple, transparent pricing</h2>
            <p className="text-gray-600">All plans include a 2% platform fee on donations processed.</p>
          </div>

          <div className="grid sm:grid-cols-3 gap-6">
            {[
              {
                name: "Free",
                price: "$0",
                period: "/month",
                features: ["1 active campaign", "Up to 50 donors", "Milestone tracking", "Email notifications"],
                cta: "Start free",
                highlight: false,
              },
              {
                name: "Starter",
                price: "$49",
                period: "/month",
                features: ["5 active campaigns", "Unlimited donors", "Photo evidence uploads", "Custom campaign page", "Donor analytics"],
                cta: "Start free trial",
                highlight: true,
              },
              {
                name: "Growth",
                price: "$149",
                period: "/month",
                features: ["Unlimited campaigns", "Custom branding", "Priority support", "API access", "Audit trail export"],
                cta: "Contact us",
                highlight: false,
              },
            ].map((plan) => (
              <Card
                key={plan.name}
                className={plan.highlight ? "border-2 border-emerald-600 relative" : ""}
              >
                {plan.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-emerald-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                      Most popular
                    </span>
                  </div>
                )}
                <CardContent className="p-6">
                  <h3 className="font-bold text-gray-900 text-lg mb-1">{plan.name}</h3>
                  <div className="flex items-baseline gap-0.5 mb-6">
                    <span className="text-3xl font-extrabold text-gray-900">{plan.price}</span>
                    <span className="text-gray-500 text-sm">{plan.period}</span>
                  </div>
                  <ul className="space-y-2.5 mb-6">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link href="/signup">
                    <Button
                      className="w-full"
                      variant={plan.highlight ? "default" : "outline"}
                    >
                      {plan.cta}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4 bg-emerald-600">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to build donor trust that lasts?
          </h2>
          <p className="text-emerald-100 text-lg mb-8">
            Join nonprofits using ImpactTrace to turn one-time donors into lifelong supporters.
          </p>
          <Link href="/signup">
            <Button size="xl" className="bg-white text-emerald-700 hover:bg-emerald-50">
              Get started for free
              <ArrowRight className="h-5 w-5 ml-1" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-12 px-4">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2 text-white font-bold">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600">
                <BarChart3 className="h-4 w-4 text-white" />
              </div>
              ImpactTrace
            </div>
            <p className="text-gray-400 text-sm">
              © {new Date().getFullYear()} ImpactTrace. Transparent giving for education &amp; infrastructure.
            </p>
            <div className="flex gap-4 text-sm text-gray-400">
              <Link href="/login" className="hover:text-white">Log in</Link>
              <Link href="/signup" className="hover:text-white">Sign up</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
