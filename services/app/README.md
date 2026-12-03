# LeadMaxMedia
Convert prospects to customers.

## Local Docker preview
From the repository root, run `docker compose up -d` and open http://127.0.0.1:8080/?dev=1. This builds the app and serves production assets with Nginx. Rerun after edits to rebuild; `docker compose down` stops the preview without removing the named volume. Keep service-local configuration in `services/<service>/.env`; only `.env.example` templates belong in Git. To override the app preview port, set `LXM_HTTP_PORT` in `services/app/.env` and run `docker compose --env-file services/app/.env up -d` so Compose uses it for port interpolation. Never put secrets in `VITE_*` variables, which are exposed to client code.

## Private Tailscale endpoint
`docker compose up -d` builds `services/nginx`, which listens on host loopback at `127.0.0.1:8088`. The tailnet IP, hostname and HTTPS port are recorded in `services/nginx/.env` for local reference; editing them does not reconfigure Tailscale Serve. Keep its loopback target stable; do not publish it on the LAN, forward it at the router, or enable Funnel. Compose does not manage Tailscale or the separate Hermes endpoint on port 443. Use `docker compose ps` to check both HTTP health checks; both services use `restart: unless-stopped`.

## Development
From `services/app`, use the Node version in `.nvmrc` and the Yarn version pinned in `package.json`.

```bash
. "$HOME/.nvm/nvm.sh"
nvm install
nvm use
npm install --global corepack@0.36.0
corepack enable
yarn install --immutable
yarn serve
```

Open http://127.0.0.1:8081/?dev=1. In later sessions, run `nvm use` then `yarn serve`. To verify your changes, run `yarn lint --no-fix` and `yarn build`.

Videos are served directly from `public/media/`. To replace a video, replace `intro.mp4`, `checkup.mp4`, or `meeting.mp4` there and rebuild.

## Regression checks

Run `yarn playwright install chromium` once, then `yarn test`. The command builds production assets and compares them with the original Vue site. See [the regression suite](tests/README.md) for the frozen revision and environment, and [package-age warnings](tests/package-age.md) for older transitive releases.

## Useful Links
- See [Vue documentation](https://vuejs.org/) and [Vite configuration](https://vite.dev/config/).
- [Node Gmail Setup](https://www.labnol.org/google-api-service-account-220405)
- [Emailjs Setup](https://www.freecodecamp.org/news/send-emails-from-your-vue-application/)
- [Favicon Generator](https://favicon.io/favicon-converter/)