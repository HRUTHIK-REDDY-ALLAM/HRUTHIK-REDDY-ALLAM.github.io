# Hruthik Reddy Allam — Portfolio

A full-stack portfolio website built with **Next.js 15**, **Tailwind CSS 4**, and **Framer Motion**. Dark glassmorphism design with neural-gradient backgrounds, typewriter hero, scroll-reveal animations, animated stat counters, a tech marquee, and a working contact form backed by a Next.js API route.

## Sections

- **Hero** — typewriter roles, floating gradient blobs, entrance animations
- **About** — bio, animated stat counters, experience timeline, education
- **Skills** — categorized glass cards + scrolling tech marquee
- **Projects** — Detective AI, Smart-Attendance (featured work cards)
- **Achievements** — SIH 2025 + national hackathon wins
- **Contact** — glass form posting to `/api/contact`

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production

```bash
npm run build
npm start
```

Deploys cleanly to [Vercel](https://vercel.com) — just import the repo.

## Customizing

- All content (roles, projects, skills, achievements, links) lives in [lib/data.ts](lib/data.ts).
- To make the contact form actually deliver email, plug a provider (e.g. [Resend](https://resend.com)) into [app/api/contact/route.ts](app/api/contact/route.ts).
- Design tokens (colors, glass effects, animations) live in [app/globals.css](app/globals.css).
- 3D effects: mouse-tilt cards with glare ([components/Tilt3D.tsx](components/Tilt3D.tsx)), rotating 3D particle network ([components/ParticleField.tsx](components/ParticleField.tsx)), spinning glass cubes ([components/Cube3D.tsx](components/Cube3D.tsx)), and 3D rotate-in scroll reveals throughout.
