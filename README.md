# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Backend

The site uses its own backend in [`server/`](server/README.md) (Express + SQLite, photos stored on disk).
Start it with `cd server && npm install && npm start`, then run the website. The website reads the
backend address from `VITE_API_URL` in `.env` (default `http://localhost:5000/api`). Public pages show
their built-in content when the backend is not running.

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS
