# Studio site redesign

Date: 2026-12-01. Written in flow mode: the decisions marked **(agent call)** were taken without the owner and are listed again in the pull request.

## Intent

The published site is a bare page with the studio name and one link. It has to become a real studio home: animated, with a clear identity of its own, showing SquirrelRush as the first game while leaving room for games of other genres. The privacy policy gets the same identity.

## Goals

- A home page with an animated egg-cracking opening, the first game in evidence, a place for the next one and a contact address.
- One visual identity for the studio, separate from the identity of each game.
- The privacy policy in the same identity, comfortable to read on a phone.
- Portuguese and English.
- Works well on phones and desktops, light to load, respects `prefers-reduced-motion`.

## Non-goals

- News, blog, careers, store, accounts or newsletter.
- `app-ads.txt` (needs the real AdMob publisher ID).
- New game captures from the Unity Editor.

## Anti-goals

- Copying brands, texts, images or layouts one to one from the reference sites.
- Trackers, cookies, browser storage or third-party requests of any kind: the policy declares a game directed to children, without analytics.
- A studio page that looks like it belongs to SquirrelRush.
- Claims that are not true today (download buttons, release dates, team size, announced games).

## Constraints

- Static files served by GitHub Pages from the repository root, no build step, no dependencies.
- `https://hatchingdreamsgames.com/squirrelrush/privacy/` must not change.
- The meaning of the policy text does not change. Only the update date changes, to December 1, 2026.
- `.nojekyll` and `CNAME` stay as they are.
- No comments in any file.

## References

Owner's list: Riot Games, Wild Rift, Valorant, League of Legends, Fortnite, World of Warcraft, Epic Games Store, Free Fire and Roblox. What is taken from them, as general patterns only:

| Pattern | Here |
|---------|------|
| Full screen hero with one strong visual and one main action | Animated egg with the studio name and two actions |
| Fixed top bar with few entries and a language switch | Logo, Games, Studio, Contact, PT or EN; it scrolls away on phones to leave room |
| Large artwork cards for each game | A SquirrelRush world with its own colors and screens |
| Each game keeps its own art inside a common studio frame | Studio night theme around, game theme inside the game block |
| Section titles in large display type with motion on entry | Baloo 2 headings revealed while scrolling |
| Dense footer with legal links | Short footer with privacy, contact and language |

## Approaches

1. **Hand written HTML, CSS, SVG and a very small script (chosen).** No build, no dependencies, smallest download, easy to publish and to keep. Two languages mean two home files that must be kept in step, which a test guards.
2. **Static site generator (Astro or Eleventy).** Shared layout and translations, worth it with many games. Adds a toolchain, dependencies and a publishing workflow for three pages.
3. **Animation library or WebGL hero.** Richer effects, heavier on phones and extra code to audit for a site that must stay free of third parties.

## Identity

The studio is the egg before anyone knows what is inside: night background, cream shell, golden light. Same language as the in-game studio intro.

| Token | Dark | Use |
|-------|------|-----|
| night | `#0b0b0e` | Page background |
| shell | `#f1efe8` | Main text and egg |
| gold | `#fac775` | Cracks, highlights, main action |
| gold deep | `#f2b94e` | Gradients |
| ray | `#faeeda` | Rays behind the egg |

- Display type: Baloo 2 ExtraBold, self-hosted, converted to WOFF without changing glyphs, with its OFL file. Body type: system fonts.
- SquirrelRush block: forest greens, wood brown, its yellow title color and its font, Lilita One, self-hosted unmodified with its OFL file.
- The home page is always dark. The policy follows the light or dark preference of the device **(agent call)**.

## Pages

| Path | Content |
|------|---------|
| `/` | Home in Portuguese |
| `/en/` | Home in English |
| `/squirrelrush/privacy/` | Policy in Portuguese and English on the same page, as today |

Two home files instead of a script that swaps texts, so no preference has to be stored **(agent call)**.

### Home, from top to bottom

1. **Top bar:** egg mark and studio name, Games, Studio, Contact, language switch.
2. **Hero:** a large egg with the opening described under Motion. Headline "Ideias que saem da casca" / "Ideas breaking out of the shell", one line about the studio, actions to the games and to the contact.
3. **Ribbon:** a moving strip saying that no genre is fixed (adventure, racing, puzzle, strategy, simulation, party), presented as worlds the studio can explore, not as announced games.
4. **Games:** the SquirrelRush world (feature art, short pitch, four highlights, three screens in phone frames, "Coming soon to Android", privacy link), then the "next egg" card, uncracked and gently rocking, with no promise about genre or date.
5. **Studio:** three principles: play first, every game its own world, small details matter.
6. **Contact:** large mail action to `contato@hatchingdreamsgames.com`.
7. **Footer:** name, year, privacy, language.

Texts about SquirrelRush come from its store listing and say nothing the listing does not say.

### Privacy policy

Header with the studio mark linking home, language links `#pt` and `#en`, each language in its own reading card, line length around 65 characters, large touch targets, back to top link. Headings and paragraphs are the current ones, word for word, except the two dates.

## Motion

- CSS animations on transform, opacity and stroke offset.
- On load the egg tells the full version of the in-game studio intro once, without sound, one and a half times slower, in 5.7 s set by `--cycle`: intact egg, two cracks with "Ha...", two more with a bigger "Ha...", swell with "HATCHING!" and rays, shards and a golden egg growing, studio name, white flash. It then rests on the cracked egg, softly glowing, with the studio name. Light stays around the egg so the headline is always readable **(agent call)**. Tapping the egg replays it.
- `assets/site.js` (first party, deferred) only reveals sections while scrolling and replays the egg. Without the script everything is visible and the opening still plays.
- With `prefers-reduced-motion: reduce` there is no movement: the egg is shown already cracked with the studio name, the ribbon stands still and sections are visible.

## Privacy and safety

Every page carries a `Content-Security-Policy` meta tag limited to the site itself. Nothing is stored in the browser. The only outbound addresses are the mail link and the Google link already in the policy.

## Files

```
index.html
en/index.html
squirrelrush/privacy/index.html
assets/site.css
assets/policy.css
assets/base.css
assets/site.js
assets/fonts/
assets/img/
tests/site.test.mjs
README.md
```

## Budget

First load of a home page, all files included, under 900 KB. Images below the first screen load lazily.

## Tests

`node --test tests/` with no dependencies: published address and `CNAME`, policy text equal to the approved text with the new dates, every local reference resolves, no third-party resource, no storage or cookie use, content security policy present, reduced motion handled, both homes with the same structure, image descriptions, size budget, no comments.

Manual: the three pages in the browser at desktop and phone sizes, and with reduced motion.

## Left to the builder

- Exact copy beyond the texts above, spacing, timing and breakpoints.

## Known follow-ups

- Replace the SquirrelRush screens (taken on 2026-11-05) with final captures. The gameplay one was retouched on 2026-12-01 with the game's body sprite to close the neck gap, matching the fix made in the game.
- Add the Google Play link when the game is published.
- `app-ads.txt` once the AdMob publisher ID exists.
- The `docs/` and `tests/` folders are served publicly because Pages publishes the repository root. The repository is public already.
