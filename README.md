# Hatching Dreams website

Static site of the Hatching Dreams game studio, published by GitHub Pages at <https://hatchingdreamsgames.com>.

## Structure

| Path | Content |
|------|---------|
| `index.html` | Home in Portuguese |
| `en/index.html` | Home in English |
| `squirrelrush/privacy/index.html` | SquirrelRush privacy policy in both languages. This address is registered in the Play Console and must not change |
| `assets/base.css` | Identity tokens, header, footer and buttons |
| `assets/site.css`, `assets/site.js` | Home styles, scroll reveal and egg replay |
| `assets/policy.css` | Policy styles |
| `assets/fonts/`, `assets/img/` | Self-hosted fonts and images |
| `tests/` | Checks that run with Node |
| `docs/superpowers/` | Design and plan |

There is no build step and there are no dependencies. The two home pages share the same markup, so a change in one has to be made in the other.

## Rules

- No trackers, cookies, browser storage or third-party requests. SquirrelRush is directed to children and its policy declares no analytics.
- No change to the meaning of the privacy policy without the owner's approval. When its text changes, update the date in both languages and `tests/policy-text.json`.
- No comments in the files.
- Motion has to respect `prefers-reduced-motion`.

## Preview

All local addresses start at the site root, so serve the folder instead of opening the files:

```powershell
npx --yes http-server . -p 4173 -c-1
```

## Tests

```powershell
node --test tests/site.test.mjs
```

## Publishing

GitHub Pages publishes the root of `master`. Task branches start from `develop` and enter it through a pull request. A `release/release-vX.Y` branch is cut from `develop` for the final check and merged into `master`, which publishes the site, and then `master` is merged back into `develop`.

## Credits

| Asset | Source | License |
|-------|--------|---------|
| Baloo 2 ExtraBold, converted to WOFF | Ek Type, Google Fonts | SIL OFL 1.1, `assets/fonts/OFL-Baloo2.txt` |
| Lilita One | Juan Montoreano, Google Fonts | SIL OFL 1.1, `assets/fonts/OFL-LilitaOne.txt` |
| SquirrelRush art and screens | Hatching Dreams | All rights reserved |
