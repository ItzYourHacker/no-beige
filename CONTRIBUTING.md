# Contributing to no-beige

Thanks for helping. Every word of `SKILL.md` is loaded each time the skill is used, so the bar for adding text is high.

## Report a problem

Open an [issue](https://github.com/ItzYourHacker/no-beige/issues/new/choose) with the exact request you typed, a screenshot of the result, and what you expected. Remove private code and secrets first.

## Change the rules

Design rules live in `references/design.md`, library examples in `references/libraries.md`, everything else in `SKILL.md`. A new rule should:

1. Fix something an agent really did wrong. Show the request and a screenshot.
2. Say what to do in one line, in plain words.
3. Replace or shorten an existing rule if it can.
4. Work for every brand, not for one taste.

## Add or change an effect

Edit the files in `effects/`, then run `node scripts/build.mjs` to write them into the skill. An effect must be your own code, and:

- work without a library,
- have a still version, and stay off with reduced motion,
- return a function that removes everything it added,
- take its colours from options,
- appear in `demo/index.html` and in the table in `SKILL.md`.

Open the demo through a server, at phone and desktop width, before you send it: `npx serve .`, then `/demo/`.

## Checks

```bash
node scripts/check.mjs
```

## Pull requests

- One change per pull request.
- Don't reformat text you aren't changing.
- By contributing, you agree that your work is released under the [MIT license](LICENSE) and that you follow the [code of conduct](CODE_OF_CONDUCT.md).
