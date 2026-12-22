# InternTrack

**Your Internship Journey, Organized.**

InternTrack helps university students keep track of their internship applications: company, position, location, status, deadline and notes, with an overview of their progress.

Project 2 turns the Project 1 app into a full-stack application:

- `frontend/`: React Native, Expo and Expo Router
- `backend/`: Node.js, Express, Zod, Prisma and PostgreSQL

More documentation: [API endpoints](docs/api.md) · [Screen flow](docs/screen-flow.md) · [Database diagram](docs/database.md) · [Screenshots](docs/screenshots.md)

## Setup

You need Node.js 22.12 or newer, and either Docker Desktop or a Supabase project. For a phone you also need Expo Go.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env`:

- `JWT_SECRET`: a long random value. The command that generates one is in the file.
- `DATABASE_URL`: keep the default for Docker, or paste a Supabase connection string (**Connect > Session pooler**).

Start the database. Skip this command when using Supabase:

```bash
docker compose up -d
```

Create the tables, generate the Prisma Client and, optionally, add the demo accounts:

```bash
npm run db:deploy
npm run db:generate
npm run db:seed
```

Start the API at `http://localhost:4000/api`:

```bash
npm run dev
```

After changing `prisma/schema.prisma`, run `npm run db:migrate` and then `npm run db:generate`.

### 2. Mobile app

In a second terminal:

```bash
cd frontend
npm install
npx expo start
```

Scan the QR code with the iPhone Camera app, or from Expo Go on Android. Press `w` for the web version.

### API address

In development the app finds the API by itself: it uses the address of the computer running Expo, on port 4000. The phone and the computer must be on the same Wi-Fi, and the computer's firewall must allow port 4000.

If that does not work (for example with `--tunnel`), copy `frontend/.env.example` to `frontend/.env`, set the address, and restart Expo:

| Device | `EXPO_PUBLIC_API_URL` |
|---|---|
| Physical phone | `http://YOUR_COMPUTER_LAN_IP:4000/api` |
| Android emulator | `http://10.0.2.2:4000/api` |
| iOS simulator or web | `http://localhost:4000/api` |

## Test accounts

Use **Create account** in the app with any email and a password of at least 6 characters. Or run `npm run db:seed` in `backend`, which creates two demo accounts:

| Email | Password |
|---|---|
| `student@interntrack.com` | `intern123` |
| `omar@interntrack.com` | `intern123` |

## Testing

With the database running:

```bash
cd backend
npm test
```

The tests cover validation, login, tokens, create/read/update/delete, and access by another user. They use temporary accounts and delete them afterwards.

### One user cannot change another user's record

With the API running and the demo accounts added. Log in as Sara and copy the `id` of one application:

```bash
SARA=$(curl -s localhost:4000/api/auth/login -H 'Content-Type: application/json' -d '{"email":"student@interntrack.com","password":"intern123"}' | node -pe 'JSON.parse(fs.readFileSync(0)).data.token')
ID=$(curl -s localhost:4000/api/applications -H "Authorization: Bearer $SARA" | node -pe 'JSON.parse(fs.readFileSync(0)).data[0].id')
```

Try to delete it as Omar. The API answers `403`:

```bash
OMAR=$(curl -s localhost:4000/api/auth/login -H 'Content-Type: application/json' -d '{"email":"omar@interntrack.com","password":"intern123"}' | node -pe 'JSON.parse(fs.readFileSync(0)).data.token')
curl -i -X DELETE localhost:4000/api/applications/$ID -H "Authorization: Bearer $OMAR"
```

## Implemented features

- Registration and login with accounts in PostgreSQL. Passwords are hashed with bcrypt; login returns a JWT.
- Protected API routes. Users only see their own applications, and the API refuses requests for anyone else's.
- Dashboard with totals per status and recent applications.
- Applications list with search by company or position, and a status filter.
- Details, add, edit, and delete with confirmation.
- Validation with Zod in the app and again in the API.
- Loading, empty, no-results, success and error messages, with "Try again" when the server cannot be reached.
- Pull down to refresh on the Dashboard and Applications list.
- The login is remembered after a restart, and cleared by **Log out** or when the token expires.

## How it fits together

```
backend/
├── prisma/           schema, migrations, demo data
├── src/
│   ├── routes/       auth and applications endpoints
│   ├── middleware/   token check, body validation, error handling
│   ├── schemas/      Zod schemas
│   └── lib/          configuration, Prisma client, tokens
└── test/             API tests
frontend/src/
├── app/              screens (Expo Router)
├── components/       reusable interface parts
├── context/          AuthContext (user, token) and ApplicationsContext (list)
├── services/         all requests to the API
├── schemas/          Zod schemas for the forms
└── storage/          saved login
```

- **Login state:** `AuthContext` holds the user and token. `ApplicationsContext` reads the token from it and sends it with every request.
- **Main data:** applications are stored only in PostgreSQL. The app keeps a copy in memory, and changes it only after the API confirms.
- **Local storage:** only the login (token, name and email) is saved on the device, in the iOS Keychain or Android Keystore through `expo-secure-store`. The web version uses browser storage and is meant for development.

## Known limitations

- Logging out removes the token from the device, but the token itself stays valid until it expires (7 days).
- There is no password reset, email verification or limit on login attempts.
- The deadline is typed as `YYYY-MM-DD` rather than chosen in a date picker.
- The app needs a connection to the API; there is no offline mode.
- Search and filtering happen in the app, on the full list.

## Tested with

- **Expo SDK 58** (React Native 0.88), Node.js 24, PostgreSQL 17 in Docker, on macOS.
- **Web version** in Chrome at phone size: the full journey, including restarting the app, the API and the database.
- The iOS bundle builds without errors. **Not yet tested on a physical iPhone or an Android device.**

## AI-use statement

I built Project 1 myself, using AI (Claude) for debugging and explanations. For Project 2 I used Claude Code much more heavily: it wrote most of the backend, the code connecting the app to the API, the tests and this documentation, and it ran the tests listed above. Commits it helped with are marked `Co-Authored-By: Claude`.

## Final submitted version

The submitted ZIP matches the commit tagged **`project2-final`** in this repository.
