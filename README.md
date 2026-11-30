# Agro

Farmer advisory API. This slice serves the crop catalogue and the list of published document summaries.

## Requirements

Java 17.

## Test

```
gradlew.bat :services:core-api:test
```

Tests use an in-memory database. They do not need Docker.

## Run

PostgreSQL must be listening on `localhost:5432`, database `agro`, user `agro`, password `agro`. `infra/docker-compose.yml` starts that database once Docker is installed.

```
gradlew.bat :services:core-api:bootRun
```

Then open `http://localhost:8080/api/v1/catalog/crops?lang=hi`.

`lang` accepts `hi`, `pa`, `mr`, and `en`. It defaults to Hindi. A crop with no translation in the requested language is returned in English.

Browsers may call the API only from the origins in `AGRO_CORS_ALLOWED_ORIGINS` (default `http://localhost:8081,http://localhost:19006`).

### Login

Login uses an Indian mobile number and a 6-digit code.

- `POST /api/v1/auth/otp/request` with `{"phone": "9876543210"}` sends a code. A number can ask for one code every 30 seconds and 5 per hour.
- `POST /api/v1/auth/otp/verify` with `{"phone": "...", "code": "..."}` returns `{"token": "..."}`. A code lasts 5 minutes and allows 5 tries.
- `GET /api/v1/me` and `POST /api/v1/auth/logout` take the header `Authorization: Bearer <token>`. A session lasts 30 days.

Errors use these `code` values: `invalid_phone`, `invalid_code`, `too_many_requests`, `unauthorized`, `invalid_request`.

No SMS is sent yet. With `AGRO_OTP_SENDER=log` (the default) the code is written to the API log as `DEV OTP for +91...`. Before production, add an `OtpSender` that calls a real SMS provider and set `AGRO_OTP_SENDER` to it. Any other value stops the API from starting.

### Guides, calendar and profile

Public (no login):

- `GET /api/v1/documents/{id}?lang=hi` returns a published guide as `{id, code, title, sections, publishedBy, publishedAt, aiGenerated}`. A guide with no published version in that language returns 404 `guide_not_found`.
- `POST /api/v1/documents/{id}/reads?lang=` records one open. Login is optional.
- `GET /api/v1/languages` lists languages that are turned on.
- `GET /api/v1/videos?lang=&crop=` and `GET /api/v1/videos/{id}?lang=` return published videos that farmers can play. `POST /api/v1/videos/{id}/views` records one view.
- `POST /api/v1/questions` with `{text, lang}` requires login.
- `GET /api/v1/regions` lists the states a farmer can choose.
- `GET /api/v1/helplines?lang=hi&region=<code>` lists helplines. Without `region` only nationwide lines are returned.
- `GET /api/v1/calendar?region=<code>&crops=<uuid>,<uuid>` returns `{cropId, taskType, startMonth, endMonth}` rows. A window can run over the new year (for example 12 to 2). An unknown region returns 400 `unknown_region`.

With `Authorization: Bearer <token>`:

- `GET` and `PUT /api/v1/me/profile` with `{firstName, lastName, dateOfBirth, regionCode, district, landAcres, detailsCompleted}`. `PUT` replaces everything, so a missing field is cleared. A date of birth must be from 1900 up to today. Land must be above 0 with at most 2 decimals. After the login code, the app asks for the name and birth date, then the state, district and land.
- `GET /api/v1/me/saved?lang=`, `PUT` and `DELETE /api/v1/me/saved/{id}`. Saving twice or removing twice is safe.
- `GET /api/v1/me/progress?lang=` returns the 5 most recent guides, and `PUT /api/v1/me/progress/{id}` with `{section}` (0 to 1000) stores the last section read.
- `POST /api/v1/documents/{id}/feedback` with `{helpful}`. One answer per person and guide; a new answer replaces the old one.
- `POST /api/v1/documents/{id}/flags` with `{reason}` (up to 500 characters). One open report per person and guide; a new reason replaces the old one.

States and union territories, the national Kisan Call Centre (1800-180-1551), and a short "how to use" guide are loaded. Crop timings are not. Add those in a later migration from a state agriculture department or KVK crop guide. Until then, Home says that no schedule is available.

## Admin portal

`admin` is the Next.js portal. It calls core-api from the server. The browser keeps the session in an httpOnly cookie.

```
cd admin
npm install
npm run dev
```

Open `http://localhost:3000`. The API default is `http://localhost:8080`. Set `AGRO_API_URL` to point somewhere else.

An admin is a phone number that has already logged in once, plus a row in `admin_user`:

```sql
insert into admin_user (user_id, display_name, created_at)
select id, 'Dr. Anil Patil, KVK Baramati', current_timestamp
from app_user where phone = '+919876543210';
```

The portal can upload a source PDF, queue a Gemini summary per language, edit and publish it, paste or upload videos, and edit crops and languages. Farmers see the publisher's display name on a guide.

The worker writes those summaries and uploads videos. It uses the same database and the same `AGRO_STORAGE_DIR` as core-api (default `data/files`), and it listens on port 8082.

```
gradlew.bat :services:worker:bootRun
```

Set these only in the environment, never in the repo:

- `AGRO_GEMINI_API_KEY` and, if needed, `AGRO_GEMINI_MODEL` (default `gemini-2.5-flash`)
- `AGRO_YOUTUBE_API_KEY` so pasted links can be checked
- `AGRO_YOUTUBE_CLIENT_ID`, `AGRO_YOUTUBE_CLIENT_SECRET`, `AGRO_YOUTUBE_REFRESH_TOKEN` so uploads work

Creating the Google Cloud project, turning on the YouTube Data API, signing in once as the channel owner, and the YouTube API audit are free. Keep billing off on that project. Leave the Google sign-in screen in production, or the channel login expires after 7 days. Until the audit passes, uploads stay private and farmers cannot play them; pasted unlisted links work immediately.

## Farmer app

`apps/mobile` is the Expo app. It calls the API at `EXPO_PUBLIC_API_URL`. When that is unset, the browser uses `http://localhost:18080` and the Android emulator uses `http://10.0.2.2:18080`.

```
cd apps\mobile
npm install
npx expo start --web --port 8081
```

The default expects the API started with `--args="--server.port=18080"`. On a phone with Expo Go, set `EXPO_PUBLIC_API_URL` to the computer's LAN address, for example `http://192.168.1.10:18080`.
