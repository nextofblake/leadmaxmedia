# Vue production regression suite

`yarn test` compares the Vite production build to frozen Vue CLI main, revision `a039bcbf821719c54df7384685ef1774d8ddcf93`. It does not update the references. Install Chromium with `yarn playwright install chromium` (on Linux, `--with-deps` if needed). Use the same fonts and browser for pixel comparisons: Chromium 159, viewport 1440×900 or 390×844, DPR 1, Arimo/Cousine on Linux. Mobile here is viewport emulation. Tests block outbound traffic and intercept analytics and redirects; they never send email or make a booking.

`flows.parity.spec.cjs` covers the form, intro reel, cards, playback and booking/audit flows. Settled screenshots are exact (no masks). `motion.parity.spec.cjs` samples actual animation frames, resize and reversals against three frozen main timing runs per viewport. `services.parity.spec.cjs` checks native Vue watches against the candidate ProfileService and NetworkService. `goldens/`, `evidence/` and `frozen.json` are the references; `.results/` is generated. Do not regenerate references from the candidate.

To recheck the UI against original main, use a clean detached worktree at the frozen revision, select its Node version, and run `yarn install --immutable && yarn build` inside it. In this checkout run:

```
BASELINE_WORKTREE=/absolute/path/to/worktree PARITY_MODE=recheck yarn playwright test flows motion --project=chromium-desktop --project=chromium-mobile
```

Generation is separate and intentional: replace `recheck` with `baseline` only for the clean original build whose digest matches `frozen.json`. Run `motion` with `--repeat-each=3` when generating timing references. The test server binds locally and supports deep links; production Nginx must also be checked separately. No WebKit golden images are supplied.
