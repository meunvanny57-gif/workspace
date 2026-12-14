# WORKSPACE Cambodia — V1 Starter

A responsive React + Vite frontend prototype for WORKSPACE.

## Included
- Responsive desktop and mobile-first home dashboard
- Khmer / English language toggle
- Community preview cards
- Labor Law AI question composer UI (not connected to an AI service)
- CV, jobs, company and profile navigation placeholders
- Supabase client dependency and `.env.example` for later integration

## Run locally
1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env` only when ready to connect Supabase.
4. Run `npm run dev`.

## Important
This is a frontend prototype, not a production-ready service. Authentication, database reads/writes, AI responses, CV PDF export, job applications, moderation, and admin approval workflows are not implemented yet. Before connecting Supabase, review and tighten the current database RLS policies. Never put a Supabase service-role key or OpenAI secret key in frontend environment variables.
