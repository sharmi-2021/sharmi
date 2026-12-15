# Shalom Life Center — local backend

Express + SQLite + Multer + JWT. Everything is stored on this computer:
the database in `server/data/shalom.sqlite` and uploaded photos in `server/uploads/`.

## Run

```sh
cd server
npm install
npm start          # http://localhost:5000
```

Needs Node.js 20 or newer. Then start the website from the project root (`npm install && npm run dev`).
The website talks to `http://localhost:5000/api` unless `VITE_API_URL` is set in the root `.env`.

## First admin

Open `/admin` on the website and choose **Sign Up**. The first account becomes the admin.
After that, sign-up is closed; only a signed-in admin can create another account.

## Optional settings (environment variables)

| Name | Default | Purpose |
| --- | --- | --- |
| `PORT` | `5000` | Port to listen on |
| `JWT_SECRET` | generated into `server/.jwt-secret` | Secret that signs admin sign-in tokens |
| `CORS_ORIGIN` | any | Comma-separated website addresses allowed to call the API |
| `DB_PATH` | `server/data/shalom.sqlite` | Database file |
| `UPLOAD_DIR` | `server/uploads` | Folder for uploaded photos |

## API

| Method | Path | Access |
| --- | --- | --- |
| POST | `/api/auth/signup`, `/api/auth/login` | public |
| GET | `/api/auth/me` | admin |
| GET | `/api/leaders` | public |
| POST / PUT / DELETE | `/api/leaders`, `/api/leaders/:id` | admin |
| GET | `/api/gallery` | public |
| POST (multipart: `title`, `category`, `file`) / DELETE | `/api/gallery`, `/api/gallery/:id` | admin |
| POST | `/api/inquiries`, `/api/volunteers` | public |
| GET / DELETE | `/api/inquiries`, `/api/volunteers` (`/:id`) | admin |
| GET | `/api/settings` | public |
| PUT (multipart: `key`, `value`, optional `file`, `remove`) | `/api/settings` | admin |

Admin requests send `Authorization: Bearer <token>`.

## Backup

Copy `server/data/` and `server/uploads/` somewhere safe.
