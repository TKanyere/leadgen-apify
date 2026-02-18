# LeadGen UK + Apify

AI-powered B2B lead generation tool for UK businesses. Find, scrape, and qualify business leads using **Apify** and **Gemini AI**.

## Features

- **Deep Scrape Mode** — Uses Apify's `code_crafter/leads-finder` actor for verified emails, phone numbers, LinkedIn profiles, and company data
- **Quick AI Mode** — Uses Gemini with Google Search grounding for fast (but less accurate) results
- **Lead Scoring** — Automatic scoring based on contact completeness
- **Email Drafting** — AI-generated cold outreach emails
- **Strategy Advisor** — AI suggestions for target industries
- **CSV Export** — Export leads with all contact details
- **Dark Mode** — Full dark mode support

## Local Setup

1. Clone and install:
   ```bash
   git clone https://github.com/TKanyere/leadgen-apify.git
   cd leadgen-apify
   cp .env.example .env.local   # Add your API keys
   npm install
   npm run dev
   ```
2. Open `http://localhost:3005`

## Deploy to Netlify

1. Connect this repo to Netlify
2. Build settings are auto-configured via `netlify.toml`:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
3. Add environment variables in Netlify dashboard:
   - `VITE_GEMINI_KEY`
   - `VITE_APIFY_TOKEN`

## Tech Stack

- React 19 + TypeScript
- Vite 6
- Tailwind CSS (CDN)
- Gemini 2.5 Flash
- Apify REST API
- Lucide React Icons
