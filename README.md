# InternTrack

**Your Internship Journey, Organized.**

InternTrack is a mobile app built with **React Native, Expo and Expo Router** that helps university students keep track of their internship applications in one place.

## Problem and audience

Students applying for internships usually send many applications at once. It is easy to lose track of which companies they applied to, what stage each application is at, and when deadlines are. InternTrack lets a student record every application with its company, position, location, status, deadline and notes, and see an overview of their progress.

## Mock login credentials

| Email | Password |
|---|---|
| `student@interntrack.com` | `intern123` |

The demo account starts with sample (mock) applications. You can also create a new account from the Sign up screen. New accounts start with an empty list.

## Setup instructions

Requirements: [Node.js](https://nodejs.org) (LTS) and the **Expo Go** app on your phone.

```bash
# 1. Clone the repository
git clone https://github.com/lanafarrage/InternTrack_Mobile_App.git
cd InternTrack_Mobile_App

# 2. Install dependencies
npm install

# 3. Start the app
npx expo start
```

Scan the QR code shown in the terminal with the iPhone Camera app (or from inside Expo Go on Android). The phone and computer must be on the same Wi-Fi network. If the app does not load, try `npx expo start --tunnel`.

**Tested with:** Expo Go on an **iPhone (iOS)**.

## Implemented features

- **Welcome screen** with Log in and Create account buttons.
- **Mock login** validated with **Zod** (required fields, valid email format). The entered email and password are compared with the predefined credentials, and a clear error is shown if they are wrong.
- **Sign up** with Zod validation (name, email, password of at least 6 characters, matching confirmation). Duplicate emails are rejected. Accounts are saved locally with AsyncStorage.
- **Dashboard** with a greeting, stat cards (total and count per status) and the most recently added applications.
- **Applications list** showing every application as a card.
- **Search** by company or position, and **filter** by status (All, Interested, Applied, Interview, Accepted, Rejected).
- **Details screen** for a selected application.
- **Add and edit** applications through one form, validated with Zod (company, position and location required; deadline must be `YYYY-MM-DD`; notes up to 300 characters).
- **Delete** with a confirmation dialog.
- **Persistence with AsyncStorage**: added, edited and deleted applications remain after fully closing and reopening the app, including when the list is empty. Each user has their own saved list.
- **Feedback states**: a loading indicator while saved data is restored and while logging in or saving; an empty state when there are no applications; a "No results" message when search or filter match nothing; success messages after adding or editing; error messages when loading or saving fails.
- **Logout** button in the header that returns the user to the Welcome screen.
- Tab routes are protected: a user who is not logged in is redirected to the Login screen.

## Screens and navigation flow

1. Welcome (`src/app/index.tsx`)
2. Log in (`src/app/login.tsx`)
3. Sign up (`src/app/signup.tsx`)
4. Dashboard tab (`src/app/(tabs)/dashboard.tsx`)
5. Applications tab (`src/app/(tabs)/applications.tsx`)
6. Application details (`src/app/application/[id].tsx`)
7. Add / Edit application form (`src/app/application/form.tsx`)

```mermaid
flowchart TD
    W[Welcome] -->|Log in| L[Login]
    W -->|Create account| S[Sign up]
    L -->|Don't have an account?| S
    L -->|valid credentials| D
    S -->|account created| D
    subgraph Tabs [Main app - tabs]
        D[Dashboard] <--> A[Applications]
    end
    D -->|+ Add application| F[Add / Edit form]
    A -->|+ Add application| F
    A -->|tap a card| X[Application details]
    D -->|tap recent item| X
    X -->|Edit| F
    X -->|Delete + confirm| A
    F -->|Save| Back[Back to previous screen]
    Tabs -->|Log out| W
```

## Project structure

```
src/
├── app/            # Expo Router routes (screens only)
│   ├── (tabs)/     # Dashboard and Applications tabs + tab layout with logout
│   └── application/  # [id].tsx details screen, form.tsx add/edit screen
├── components/     # Reusable UI: ApplicationCard, SearchBar, FilterChips, FormField,
│                   # PrimaryButton, EmptyState, StatCard, StatusBadge
├── constants/      # Theme (colors, spacing) and mock user credentials
├── context/        # AuthContext (login/signup/logout), ApplicationsContext (app data)
├── data/           # Mock applications
├── schemas/        # Zod schemas: login, signup, application
├── storage/        # AsyncStorage helpers
├── types/          # TypeScript types
└── utils/          # Alert / confirmation dialog helpers
```

Reusable components and supporting code are kept outside the `src/app` route directory. The applications list is kept in `ApplicationsContext`, and changes are passed down through props and callbacks, so every screen shows the same data.

## Known limitations

- The login session is not saved: after restarting the app the user must log in again (their applications are still saved).
- Authentication is mock only. Sign-up accounts and passwords are stored locally in AsyncStorage as plain text, which would not be secure in a real app.
- Data is stored only on the device. There is no backend, so data does not sync between devices.
- The deadline is typed as text (`YYYY-MM-DD`) rather than chosen with a date picker.
- Tested only with Expo Go on iOS.

## AI-use statement

I used AI (Claude) to help debug errors and to explain concepts while building the app. I wrote and organized the application code myself and made sure I understand how it works. I also used Claude to help plan what to show in the demo video and to draft this README, which I reviewed and edited.

## Final submitted version

The submitted ZIP matches the commit tagged **`project1-final`** in this repository.
