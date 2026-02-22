# ImpactTrace

**See exactly where your donation goes.**

ImpactTrace is a milestone-based donation transparency platform for US nonprofits focused on education and infrastructure. Nonprofits create campaigns with concrete milestones, upload photo evidence when each milestone is reached, and donors are automatically notified — so every donor can see their impact in real time.

---

## Features

- **Nonprofit dashboard** — Create campaigns, define milestones with budgets and deadlines, upload photo evidence
- **Public campaign pages** — Donors see the full milestone roadmap and donate via Stripe
- **Donor portal** — Donors track all their donations and milestone completion in one place
- **Automatic notifications** — Email sent to all donors when a milestone is marked complete
- **Stripe Connect** — Donations go directly to nonprofit accounts; ImpactTrace takes 2% platform fee
- **Evidence trail** — Timestamped, immutable photo and narrative uploads per milestone

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Database + Auth | Supabase (PostgreSQL) |
| Payments | Stripe Connect |
| Email | Resend |
| Styling | Tailwind CSS |
| Hosting | Vercel |

---

## Getting Started

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/impacttrace.git
cd impacttrace
npm install
```

### 2. Set up environment variables

Copy the example file and fill in your values:

```bash
cp .env.local.example .env.local
```

Required variables:

| Variable | Where to get it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project settings |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase project settings |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase project settings → Service role key |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe dashboard → API keys |
| `STRIPE_SECRET_KEY` | Stripe dashboard → API keys |
| `STRIPE_WEBHOOK_SECRET` | Stripe dashboard → Webhooks |
| `RESEND_API_KEY` | resend.com |
| `RESEND_FROM_EMAIL` | Your verified sending domain |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` for local dev |

### 3. Set up Supabase database

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the contents of `src/lib/supabase/schema.sql`
3. Go to **Storage** → create a new bucket named `evidence` and set it to **public**

### 4. Set up Stripe webhooks

1. Install Stripe CLI: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`
2. Copy the webhook signing secret into `STRIPE_WEBHOOK_SECRET`

### 5. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deployment

This app is deployed on Vercel. To deploy:

```bash
npm install -g vercel
vercel --prod
```

Set all environment variables in your Vercel project settings.

---

## Project Structure

```
src/
├── app/
│   ├── (auth)/           # Login + signup pages
│   ├── dashboard/        # Nonprofit admin dashboard
│   │   ├── campaigns/    # Campaign management + milestone manager
│   │   └── settings/     # Org profile + Stripe Connect
│   ├── donor/            # Donor portal
│   ├── give/[slug]/      # Public donation pages
│   └── api/              # API routes (Stripe, webhooks, milestone completion)
├── components/
│   ├── ui/               # Base UI components
│   └── shared/           # Navbar, shared components
├── lib/
│   └── supabase/         # Supabase client + schema SQL
└── types/                # TypeScript types
```

---

## License

MIT
