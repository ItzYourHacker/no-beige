# Security

## Report a problem

Please don't open a public issue. Use [private vulnerability reporting](https://github.com/ItzYourHacker/no-beige/security/advisories/new), which only the maintainer can see.

Include what happens, how to reproduce it, and which agent you used.

## What is in this repo

- `plugin/skills/no-beige` holds the rules, two reference pages, and the effects and page check as code blocks in Markdown. Installing the skill copies only this folder. It has no hooks, network calls or dependencies.
- The effect files run in the visitor's browser after your agent copies them into your site. They load nothing from other sites and store nothing.
- The page check, `effects/measure.js`, runs in the page your agent is looking at. It reads styles and text, changes nothing and sends nothing.
- `demo/`, `effects/` and `scripts/` are for visitors and contributors. They are not installed.

## Worth reporting

- Text in the skill that could make an agent leak secrets, delete data, or act without the user's approval.
- An effect file that could run content a visitor controls.

## Good to know

A skill is advice to a model, not a safety barrier. Keep your agent's permission prompts on, and read any skill before installing it.

## Supported versions

Only the latest version on `main` gets fixes.
