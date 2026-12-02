# LeadMaxMedia
Convert prospects to customers.

## Development
Use the Node version in `.nvmrc` and the Yarn version pinned in `package.json`.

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

## Useful Links
- See Vue [Configuration Reference](https://cli.vuejs.org/config/).
- [Node Gmail Setup](https://www.labnol.org/google-api-service-account-220405)
- [Emailjs Setup](https://www.freecodecamp.org/news/send-emails-from-your-vue-application/)
- [Favicon Generator](https://favicon.io/favicon-converter/)