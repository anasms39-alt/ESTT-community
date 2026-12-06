<p align="center">
  <img src="./public/estt-community-logo.png" alt="ESTT Community logo" width="150" />
</p>

<table align="center">
  <tr>
    <td align="center">
      <img src="./public/slogan.png" alt="Partage tes ressources — aide tes camarades, gagne du temps" width="560" />
    </td>
  </tr>
</table>

<p align="center">
  A campus community platform for students of the École Supérieure de Technologie de Tétouan.
</p>

<p align="center">
  <a href="https://github.com/torchcoders/ESTT-community"><img src="https://img.shields.io/github/stars/torchcoders/ESTT-community?style=social" alt="GitHub stars" /></a>
  <a href="./LICENCE.md"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/Next.js-14-black?logo=next.js" alt="Next.js 14" />
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black" alt="React 18" />
  <img src="./public/made-in-estt-badge.svg" alt="Made in ESTT" height="20" />
</p>

<p align="center">
ESTT Community brings academic resources and student life together in one web app. Students can share course materials, discover clubs and events, chat with their community, and manage their campus profile.
</p>



## What’s inside

- **Academic resources** — browse and contribute materials by program, semester, and module.
- **Clubs and events** — club pages, member tools, event registration, and ticketing.
- **Community** — study-group chat, notifications, profiles, favorites, and contribution history.
- **Platform tools** — moderation and administration, student ads, and an installable PWA.

## Tech stack

| Area | Technologies |
| --- | --- |
| Web app | Next.js 14 App Router, React 18 |
| Styling and UI | Tailwind CSS, Radix UI |
| Authentication and data | Firebase Authentication, Firebase Realtime Database |
| File storage | Google Drive API (with legacy storage integrations in the codebase) |
| Payments and messaging | Lemon Squeezy, Brevo / SMTP, Slack webhooks |
| Progressive web app | `next-pwa` |

## Get started

### Prerequisites

- Node.js 20 or newer
- npm
- A Firebase project with Authentication and Realtime Database configured

Some features need additional third-party credentials. You can add those when you work on the related integration.

### Install and run

```bash
git clone https://github.com/torchcoders/ESTT-community.git
cd ESTT-community
npm ci
```

Create a `.env.local` file in the project root and add your Firebase web app configuration:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_DATABASE_URL=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

Then start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). `.env.local` is ignored by Git; **never commit credentials or private keys**.

### Optional integrations

Configure these only when developing the related features:

- **Firebase Admin:** `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`
- **Google Drive uploads:** `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_DRIVE_REDIRECT_URI`, `GOOGLE_DRIVE_REFRESH_TOKEN`, `GOOGLE_DRIVE_FOLDER_ID`
- **Lemon Squeezy payments:** `LEMONSQUEEZY_API_KEY`, `LEMONSQUEEZY_STORE_ID`, `LEMONSQUEEZY_TICKET_VARIANT_ID`, `LEMONSQUEEZY_AD_VARIANT_ID`, `LEMONSQUEEZY_WEBHOOK_SECRET`
- **Email:** `BREVO_API_KEY` (or `SMTP_USER` and `SMTP_PASSWORD`); `EMAIL_PROVIDER` can select the provider
- **Slack notifications:** `SLACK_WEBHOOK_ALERTS` and, as needed, `SLACK_WEBHOOK_ADMIN`, `SLACK_WEBHOOK_FINANCE`, `SLACK_WEBHOOK_COMMUNITY`
- **AI features:** `GROQ_API_KEY`

Keep server-only credentials out of `NEXT_PUBLIC_*` variables. See the integration code in `lib/` and `app/api/` for provider-specific setup.

## Developer commands

```bash
npm run dev        # Start the local development server
npm run lint       # Run ESLint
npm run typecheck  # Run the TypeScript check
npm run build      # Create a production build
npm start          # Serve the production build
```

Before opening a pull request, run the checks relevant to your change:

```bash
npm run lint
npm run typecheck
npm run build
```

## Project layout

```text
app/          Next.js routes, layouts, and API endpoints
  (admin)/    Admin pages
  (auth)/     Authentication pages
  (core)/     Signed-in application areas
  (legal)/    Legal pages
  (marketing)/Public pages
components/   Shared UI and feature components
context/      Client-side application contexts
lib/          Firebase and third-party integration helpers
public/       Static assets and PWA files
docs/         Project documentation
```

## Contributing

Contributions are welcome. Please create a focused branch, follow the existing patterns, and describe your changes in a pull request. Read [CONTRIBUTING.md](./CONTRIBUTING.md) for the workflow and commit conventions, and check [CHANGELOG.md](./CHANGELOG.md) for release history.

## License

This project is distributed under the [MIT License](./LICENCE.md).
