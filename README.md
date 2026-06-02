# 🌌 Event Horizon

> *"Where events go to become legendary — or at least not get cancelled."*

A full-stack event management platform built with **Next.js 15** and **Firebase**, with a **React Native mobile app** for event organizers.

---

## 📦 Project Structure

```
├── app/                  # Next.js web app
│   ├── dashboard/        # Event analytics
│   ├── events/           # Event management
│   ├── login/            # Authentication
│   └── ...
├── mobile/               # React Native mobile app (Expo)
│   ├── app/              # Expo Router pages
│   ├── contexts/         # React contexts
│   ├── lib/              # Firebase integration
│   └── types/            # TypeScript types
├── components/           # Web app components
├── lib/                  # Web app Firebase integration
│   └── firebase/         # Auth, Firestore, Storage
├── types/                # Shared TypeScript types
└── public/               # Static assets
```

---

## 🚀 Getting Started

### Prerequisites

You will need:

- **Node.js** ≥ 18
- **pnpm** 9.x

```bash
npm install -g pnpm@9
```

### Install Everything

```bash
pnpm install
```

### Environment Variables

Copy `.env.example` to `.env` in the root and `apps/web/` directories and fill in your Firebase credentials:

```bash
cp .env.example .env
cp apps/web/.env.example apps/web/.env
```

---

## 🏃 Running Things

### Web App

All commands are run from the **root** of the repo.

| Command | What it does |
|---|---|
| `pnpm dev` | Starts the web app (`localhost:3000`) |
| `pnpm build` | Builds the web app for production |

### Mobile App

Commands are run from the `mobile/` directory.

| Command | What it does |
|---|---|
| `cd mobile && pnpm install` | Install mobile dependencies |
| `cd mobile && pnpm start` | Start Expo dev server |
| `cd mobile && pnpm ios` | Run on iOS simulator |
| `cd mobile && pnpm android` | Run on Android emulator |

📱 **Quick Start:** See [mobile/QUICKSTART.md](./mobile/QUICKSTART.md) for detailed mobile setup instructions.

---

## 🗂️ Firebase Integration

All Firebase interactions live in `apps/web/src/lib/firebase/`.

```ts
import { signIn, signUp, logOut, onAuthChange } from '@/lib/firebase'
import { getDocument, setDocument, updateDocument, deleteDocument, queryCollection } from '@/lib/firebase'
import { uploadFile, deleteFile, getFileURL } from '@/lib/firebase'
```

**Auth:**
| Function | What it does |
|---|---|
| `signIn(email, password)` | Logs a user in |
| `signUp(email, password)` | Creates a new account |
| `logOut()` | Signs the user out |
| `onAuthChange(callback)` | Fires whenever auth state changes |

**Firestore:**
| Function | What it does |
|---|---|
| `getDocument<T>(collection, id)` | Fetch one document |
| `setDocument<T>(collection, id, data)` | Create or overwrite a document |
| `updateDocument(collection, id, data)` | Partial update |
| `deleteDocument(collection, id)` | Delete a document |
| `queryCollection<T>(collection, ...constraints)` | Query with Firestore constraints |

**Storage:**
| Function | What it does |
|---|---|
| `uploadFile(path, file)` | Upload a file, get back a download URL |
| `deleteFile(path)` | Remove a file from storage |
| `getFileURL(path)` | Get a download URL for an existing file |

---

## 🌐 Web App (`apps/web`)

Built with **Next.js 15** using the App Router.

### Route Structure

```
src/app/
├── page.tsx              → Home / Landing page
├── layout.tsx            → Root layout
├── globals.css           → Global styles + Tailwind utilities
├── login/page.tsx        → Login page
├── register/page.tsx     → Registration page
├── dashboard/page.tsx    → Event analytics dashboard
├── profile/page.tsx      → User profile
├── settings/page.tsx     → User settings
└── events/
    ├── [id]/page.tsx     → Event detail (dynamic route)
    ├── [id]/scan/page.tsx → QR code scanner for check-in
    └── create/page.tsx   → Create a new event
```

### Shared Components

```
src/components/
├── Header.tsx
├── Footer.tsx
├── EventCard.tsx
├── auth/
│   ├── AuthContext.tsx
│   └── RequireAuth.tsx
└── ui/                   # shadcn/ui components
```

### Path Aliases

The `@/*` alias maps to `src/*`:

```ts
import { Header } from '@/components/Header'
import { formatDate } from '@/lib/utils'
import type { Event, UserProfile } from '@/types'
```

### Styling

- **Tailwind CSS** — utility classes
- **shadcn/ui** — pre-built accessible components
- **Lucide React** — icon library

---

## 📱 Mobile App (`mobile/`)

Built with **Expo** and **React Native** for iOS and Android.

### Features

- 🔐 **Authentication** - Sign in with email/password
- 📅 **Event Management** - View all your created events
- 📊 **Event Details** - See registrations and attendance stats
- 📷 **QR Code Scanner** - Check in attendees by scanning QR codes
- 👥 **Registration List** - View all registrations for each event

### Tech Stack

- **Expo** ~52.0.0 with Expo Router
- **React Native Firebase** for authentication and Firestore
- **Expo Camera** for QR code scanning
- **TypeScript** for type safety

### Getting Started

See the [mobile/QUICKSTART.md](./mobile/QUICKSTART.md) for a 5-minute setup guide, or [mobile/README.md](./mobile/README.md) for full documentation.

---

## 🔧 TypeScript

- **Strict mode** is enabled
- Types are defined in `apps/web/src/types/index.ts`
- Path aliases configured in `tsconfig.json`

---

## ⚠️ Things To Be Aware Of

### 1. pnpm only
This repo uses `pnpm@9` — use it. Don't use npm or yarn.

### 2. Firebase initialization
`apps/web/src/lib/firebase/config.ts` uses a `getApps()` check to prevent initializing Firebase more than once. Always import from `@/lib/firebase`.

### 3. Environment variables
The web app reads `NEXT_PUBLIC_FIREBASE_*` environment variables. Make sure all Firebase config variables are prefixed with `NEXT_PUBLIC_` to be accessible in the browser.

### 4. `APP_NAME` constant
It's in `apps/web/src/constants/index.ts`. Update it to match your app name.

---

## 🛠️ Tech Stack

| What | How |
|---|---|
| Package manager | pnpm 9 |
| Web framework | Next.js 15 (App Router) |
| Mobile framework | Expo ~52.0.0 + React Native |
| Language | TypeScript 5 |
| Styling (Web) | Tailwind CSS 3.4 |
| UI components (Web) | shadcn/ui + Lucide React |
| UI components (Mobile) | React Native built-in + Expo Vector Icons |
| Backend | Firebase 10 (Auth + Firestore + Storage) |
| Mobile Backend | React Native Firebase 21.8.0 |

---

## 🤝 Contributing

1. Create a branch off `main`
2. Make your changes
3. Run `pnpm build` before opening a PR
4. Open a pull request with a clear description

---

## 📜 License

MIT License

Copyright (c) 2025 Event Horizon Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---

> *Built with ☕ and determination.*
