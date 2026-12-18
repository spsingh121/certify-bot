# CertifyBot

Interactive, client-side web app that walks users through a conversational step-by-step flow to preview and export printable landscape A4 PDF internship certificates with embedded QR codes.

## Overview

Creating formatted completion certificates manually in slide decks or word processors is repetitive and error-prone. CertifyBot streamlines the process into a guided chat workflow with a live side-by-side preview and instant browser-side PDF export—no backend server, database, or API keys required.

## Features

- **Guided conversational workflow:** Deterministic state machine (`welcome` → `internName` → `internshipDomain` → `organizationName` → `startDate` → `endDate` → `signatoryName` → `signatoryDesignation` → `review` → `complete`) implemented in `src/components/ChatInterface.tsx`.
- **Inline input validation:** Rejects empty values, short names (`< 2` chars), and future completion dates.
- **Live certificate preview:** `CertificatePreview.tsx` updates in real time as each field is confirmed.
- **Client-side PDF + QR generation:** Uses `jsPDF` and `qrcode` (`src/utils/certificateGenerator.ts`) to render a landscape A4 certificate with a unique certificate ID and QR code linking to a verification URL pattern (`https://verify.example.com/cert/<id>`).
- **CI build verification:** GitHub Actions runs `npm ci` and `npm run build` on every push and pull request.

## Tech Stack

- **Framework:** React 18, TypeScript, Vite 5
- **UI & Styling:** Tailwind CSS, shadcn/ui (Radix UI), Framer Motion, Lucide Icons
- **PDF & QR Generation:** `jsPDF`, `qrcode`
- **CI:** GitHub Actions (Node.js 20)

## Local Setup

### Prerequisites

- Node.js 20+ and npm

### Install & Run

```bash
git clone https://github.com/spsingh121/certify-bot.git
cd certify-bot
npm ci
npm run dev
```

### Build & Lint

```bash
npm run build
npm run lint
```

## Challenges, Tradeoffs & Known Limitations

- **Purely client-side by design:** All certificate state and PDF generation happen in the browser—zero latency, zero server cost, and no user data leaves the device.
- **Deterministic chat vs. LLM backend:** Despite the initial app subtitle referencing AI, the current flow uses a predictable local state machine rather than calling an external LLM API. That eliminates API costs and hallucinated fields for formal certificate data.
- **Placeholder verification endpoint:** Embedded QR codes currently point to `https://verify.example.com/cert/<id>`. Real verification requires wiring a lightweight backend registry or signed token verifier.
- **Automated tests pending:** Current CI verifies dependency installation and production bundling (`vite build`); unit tests for validation rules and certificate data formatting are planned next.

## Roadmap

- [x] Guided chat workflow with live certificate preview
- [x] Landscape A4 PDF export with embedded QR codes
- [x] Clean metadata, single lockfile (`package-lock.json`), MIT license, and GitHub Actions build CI
- [ ] Add unit tests (Vitest) for conversation flow validation and certificate ID formatting
- [ ] Add template themes and bulk CSV-to-PDF batch generation
- [ ] Wire optional backend verification endpoint (or signed URL payload) to replace placeholder QR domain

## License

Released under the [MIT License](LICENSE).
