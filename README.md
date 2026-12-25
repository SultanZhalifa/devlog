# DevLog

[![CI](https://github.com/SultanZhalifa/devlog/actions/workflows/ci.yml/badge.svg)](https://github.com/SultanZhalifa/devlog/actions/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-336791?logo=postgresql&logoColor=white)](https://supabase.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat)](LICENSE)

A daily log for developers. Write down what you learned or built, see your streak as a heatmap, and make entries public if you want to.

**Live demo:** [devlog-sultanzhalifa.vercel.app](https://devlog-sultanzhalifa.vercel.app)

---

## Features

- **GitHub OAuth**: one-click sign in, no password needed
- **Daily entries**: write what you learned, built, or fixed; tag by technology
- **Mood tracking**: rate how the day felt (1–5 scale)
- **Streak calendar**: GitHub-style contribution heatmap showing your daily logging streak
- **Analytics dashboard**: entries-per-week line chart, top tags bar chart, streak stats
- **Public profiles**: shareable `/:username` page with public entries and stats
- **Explore feed**: discover what other developers are learning, trending tags
- **Dark mode**: respects `prefers-color-scheme`
- **Fully responsive**: works on mobile and desktop

---

## Tech stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 16 (App Router, Server Components) |
| Language | TypeScript 5 |
| ORM | Prisma 7 |
| Database | PostgreSQL (Supabase) |
| Auth | Auth.js v5 (NextAuth), GitHub OAuth |
| UI | Tailwind CSS v4 + shadcn/ui |
| Charts | Recharts |
| Testing | Vitest + React Testing Library |
| CI/CD | GitHub Actions |
| Deploy | Vercel |

---

## Database schema

```mermaid
erDiagram
    User {
        string id PK
        string githubId UK
        string username UK
        string name
        string avatar
        string bio
        bool isPublic
    }
    Entry {
        string id PK
        string userId FK
        string content
        datetime date
        int mood
        bool isPublic
    }
    Tag {
        string id PK
        string name UK
    }
    EntryTag {
        string entryId FK
        string tagId FK
    }
    Follow {
        string followerId FK
        string followingId FK
    }

    User ||--o{ Entry : "writes"
    Entry ||--o{ EntryTag : "has"
    Tag ||--o{ EntryTag : "tagged in"
    User ||--o{ Follow : "follows"
```

---

## Getting started

### Prerequisites

- Node.js 20+
- A PostgreSQL database (free at [supabase.com](https://supabase.com))
- A GitHub OAuth App ([create one here](https://github.com/settings/applications/new))
  - Set callback URL to: `http://localhost:3000/api/auth/callback/github`

### Local setup

```bash
git clone https://github.com/SultanZhalifa/devlog.git
cd devlog
npm install

# Copy and fill in env vars
cp .env.example .env
# Fill in DATABASE_URL, AUTH_SECRET, GITHUB_ID and GITHUB_SECRET (Prisma only reads .env)

# Run database migrations
npx prisma migrate dev

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Scripts

```bash
npm run dev          # Start dev server (Turbopack)
npm run build        # Production build
npm run typecheck    # TypeScript check (tsc --noEmit)
npm run lint         # ESLint
npm run format       # Prettier
npm test             # Vitest unit tests
```

---

## Privacy and security

- A public entry is only shown while its author's profile is public too.
- API responses carry an author's name, username and avatar, never the GitHub id.
- Tags that appear only in private entries are not listed anywhere public.
- Private and missing entries both answer 404.

---

## Tests

```bash
npm test
```

The test suite covers:

- **`calculateStreak`**: 8 cases: empty, single day, consecutive days, gaps, deduplication, stale entries
- **API validation**: entry and profile fields, page size, and which author fields are public
- **`EntryCard`**: renders content, tags, and conditional user info correctly

---

## Deployment

### Vercel + Supabase (recommended, both free)

1. Create a PostgreSQL database at [supabase.com](https://supabase.com)
2. Import this repo on [vercel.com](https://vercel.com/new)
3. Add environment variables in Vercel dashboard (same as `.env.example`)
4. Run `npx prisma migrate deploy` from your local machine pointing at the production DB

---

## Project structure

```
devlog/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Landing page
│   │   ├── (auth)/login/         # Sign-in page
│   │   ├── dashboard/            # Logged-in home
│   │   ├── write/                # Entry editor
│   │   ├── analytics/            # Streak calendar + charts
│   │   ├── explore/              # Public feed + trending tags
│   │   ├── [username]/           # Public profile
│   │   └── api/
│   │       ├── auth/[...nextauth]/
│   │       ├── entries/          # GET, POST
│   │       ├── entries/[id]/     # GET, PUT, DELETE
│   │       ├── tags/             # GET trending tags
│   │       └── analytics/        # GET user analytics
│   ├── components/
│   ├── lib/
│   │   ├── db.ts                 # Prisma client singleton
│   │   ├── auth.ts               # NextAuth config
│   │   └── utils.ts              # cn(), calculateStreak(), date helpers
│   └── types/index.ts
├── prisma/schema.prisma
├── tests/
│   ├── utils/streak.test.ts
│   └── components/EntryCard.test.tsx
└── .github/workflows/ci.yml
```

---

## License

[MIT](LICENSE), Sultan Zhalifunnas Musyaffa
