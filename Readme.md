<div align="center">

<img src="public/screenshot.png" alt="Hruthik Reddy Allam — Portfolio" width="100%" />

<br />

<a href="https://readme-typing-svg.demolab.com">
  <img src="https://readme-typing-svg.demolab.com?font=Space+Grotesk&weight=700&size=28&pause=1200&color=3D8FD9&center=true&vCenter=true&width=650&lines=AI%2FML+Engineer+%7C+Agentic+AI;LangChain+%C2%B7+LangGraph+%C2%B7+RAG+%C2%B7+MCP;Building+Multi-Agent+Systems+in+Production" alt="Typing SVG" />
</a>

<p>
  <a href="https://port-dun-nine-78.vercel.app"><img src="https://img.shields.io/badge/Live%20Demo-port--dun--nine--78.vercel.app-2a6fb6?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" /></a>
</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=next.js&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Framer_Motion-12-EF3F86?style=flat-square&logo=framer&logoColor=white" alt="Framer Motion" />
  <img src="https://img.shields.io/badge/Deployed_on-Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
</p>

</div>

---

### About this project

A full-stack, motion-heavy portfolio built to showcase Agentic AI / LLM engineering work — not a template. Dark glassmorphism UI, a scroll-reactive 3D background (rotating gyroscopes, drifting wireframe cubes, a perspective grid floor), mouse-tilt project cards, a typewriter hero, and a working contact form backed by a real Next.js API route.

**Live site:** **[port-dun-nine-78.vercel.app](https://port-dun-nine-78.vercel.app)**

<br />

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Customizing](#customizing)
- [Deployment](#deployment)

<br />

## Features

| | |
|---|---|
| **Hero** | Typewriter role rotation, mouse-driven 3D parallax, floating gradient blobs, live 3D particle network canvas |
| **3D background** | Scroll-parallax gyroscopes, spinning wireframe cubes and crystals, animated perspective grid floor, aurora glow fields, film grain |
| **About** | Animated count-up stats, experience timeline, education cards — all with 3D tilt-on-hover |
| **Skills** | Categorized glass panels + an infinite auto-scrolling tech marquee |
| **Projects** | Featured case studies with an animated conic-gradient border that traces the card edge |
| **Achievements** | Hackathon wins and recognitions, alternating 3D entrance animation |
| **Contact** | Glassmorphic form validated end-to-end and posted to `/api/contact` |

<br />

## Tech stack

<table>
<tr>
<td valign="top" width="33%">

**Frontend**
- Next.js 15 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4

</td>
<td valign="top" width="33%">

**Motion & 3D**
- Framer Motion
- Canvas 2D (particle network)
- CSS 3D transforms
- Mouse-tracked tilt/parallax

</td>
<td valign="top" width="33%">

**Backend & tooling**
- Next.js API routes
- lucide-react icons
- ESLint
- Vercel (hosting + CI)

</td>
</tr>
</table>

<br />

## Project structure

```
port/
├─ app/
│  ├─ api/contact/route.ts   # Contact form endpoint (validated POST)
│  ├─ globals.css            # Design tokens, glass effects, 3D keyframes
│  ├─ layout.tsx             # Fonts + metadata
│  └─ page.tsx                # Section assembly
├─ components/
│  ├─ Header.tsx              # Glass nav + scroll progress bar
│  ├─ Hero.tsx                 # Typewriter + 3D parallax hero
│  ├─ Background3D.tsx        # Site-wide scroll-parallax 3D layer
│  ├─ ParticleField.tsx       # Canvas-based rotating particle network
│  ├─ Tilt3D.tsx               # Reusable mouse-tilt + glare wrapper
│  ├─ Cube3D.tsx               # CSS 3D wireframe cube primitive
│  ├─ About.tsx / Skills.tsx / Projects.tsx / Achievements.tsx / Contact.tsx
│  └─ Footer.tsx
└─ lib/data.ts                 # All content — edit this, not the components
```

<br />

## Getting started

```bash
git clone https://github.com/HRUTHIK-REDDY-ALLAM/portfolio-website.git
cd portfolio-website
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

**Production build:**

```bash
npm run build
npm start
```

<br />

## Customizing

- All copy — roles, experience, skills, projects, achievements, social links — lives in [lib/data.ts](lib/data.ts). Edit that file; components stay untouched.
- Design tokens (colors, glass effects, animation keyframes) live in [app/globals.css](app/globals.css).
- To make the contact form deliver real email, plug a provider (e.g. [Resend](https://resend.com)) into [app/api/contact/route.ts](app/api/contact/route.ts).

<br />

## Deployment

Deployed on [Vercel](https://vercel.com) with zero config — Next.js is auto-detected.

```bash
npx vercel deploy --prod
```

<br />

<div align="center">

**[Hruthik Reddy Allam](https://www.linkedin.com/in/allam-hruthik-reddy-28a06928b/)** · AI/ML Engineer · Hyderabad, India

[LinkedIn](https://www.linkedin.com/in/allam-hruthik-reddy-28a06928b/) · [GitHub](https://github.com/HRUTHIK-REDDY-ALLAM) · [LeetCode](https://leetcode.com/u/hruthikreddyallam/)

</div>
