# Crate: Next.js and NestJS

A record collection you can browse, search, add to, edit and delete from. A small app that shows one tech stack end to end.

| Part     | Built with                                                                                     |
| -------- | ---------------------------------------------------------------------------------------------- |
| Site     | Next.js (App Router, server components, server actions, view transitions), React, Tailwind CSS |
| API      | NestJS, TypeORM, validation on every field, OpenAPI documentation                              |
| Database | PostgreSQL, with migrations                                                                    |
| Tests    | API tests against a real database, browser tests at desktop and phone size                     |

The album covers are drawn in SVG from each record's pattern and colours. The albums and artists are invented.

Directed by me, with the code written by AI (Claude).

## Run it

You need Node 22 or newer, and nothing else: PostgreSQL runs inside Node (PGlite) during development.

```
npm install
npm run dev
```

- Site: http://localhost:3000
- API documentation: http://localhost:4000/docs

`npm test` runs the API tests. With the app running, `npm run e2e` runs the browser tests.

## Host it

`compose.yaml` runs the site, the API and PostgreSQL behind a Traefik proxy. Put `HOST` and `DB_PASSWORD` in `.env`, then run `docker compose up -d --build`. The hosted demo goes back to its sample records once a day.

The server looks for a new commit on `main` every minute and puts it live once its checks have passed. If the new version does not start, the previous one comes back.
