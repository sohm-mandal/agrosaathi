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

## Farmer app

`apps/mobile` is the Expo app. It calls the API at `EXPO_PUBLIC_API_URL`. When that is unset, the browser uses `http://localhost:18080` and the Android emulator uses `http://10.0.2.2:18080`.

```
cd apps\mobile
npm install
npx expo start --web --port 8081
```

The default expects the API started with `--args="--server.port=18080"`. On a phone with Expo Go, set `EXPO_PUBLIC_API_URL` to the computer's LAN address, for example `http://192.168.1.10:18080`.
