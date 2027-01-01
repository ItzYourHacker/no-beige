<p align="center">
  <img src="assets/banner.svg" alt="no-beige: websites that don't look like everyone else's" width="100%">
</p>

<h1 align="center">no-beige: web design and motion for your coding agent</h1>

<p align="center">
  One skill for Claude Code, Codex, Antigravity, Cursor, Gemini CLI and other AI coding agents.<br>
  Design rules, and effects that are already written.
</p>

<p align="center">
  <a href="https://github.com/ItzYourHacker/no-beige/stargazers"><img src="https://img.shields.io/github/stars/ItzYourHacker/no-beige?style=flat-square" alt="GitHub stars"></a>
  <a href="https://github.com/ItzYourHacker/no-beige/actions/workflows/check.yml"><img src="https://img.shields.io/github/actions/workflow/status/ItzYourHacker/no-beige/check.yml?branch=main&style=flat-square&label=checks" alt="Checks"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-ff2e1f?style=flat-square" alt="MIT license"></a>
</p>

<p align="center">
  <a href="#before-and-after">Before and after</a> ·
  <a href="#effects">Effects</a> ·
  <a href="#install">Install</a> ·
  <a href="#use">Use</a> ·
  <a href="#faq">FAQ</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

```bash
npx skills add ItzYourHacker/no-beige
```

Ask an agent for a website and you often get the same one: a cream or near-black page, a centred heading, three equal cards, everything fading in. no-beige makes it look at your subject first, make one bold choice, and keep the rest calm.

## Before and after

![Kumar Manas's portfolio before and after the rebuild](assets/before-after.png)

My own portfolio, [manas.page](https://manas.page). The skill didn't make this page. It's the other way round: I rebuilt the site first, then turned its effects and the lessons into no-beige.

## What it does

- **Looks before it changes.** It reads your page and brand, and measures contrast, text sizes, line length, tap targets and sideways scroll in the browser.
- **Fixes the biggest problem first.** Importance, space and type come before colour and decoration.
- **Makes one bold choice** that comes from your subject, not from a template.
- **Designs the phone layout** on its own, and every state: hover, focus, loading, empty, error.
- **Adds motion only where it explains something.** One signature effect at most.
- **Keeps your words, links and brand.** No invented numbers or quotes.
- **Checks the result** at phone and desktop width, by keyboard and with reduced motion.

## Effects

![Nine views of the demo page](assets/effects.webp)

| With WebGL | With a little JavaScript | With CSS only |
|---|---|---|
| Scroll 3D, fluid, ripple, halftone | Text scramble, image trail, 3D carousel | Mask reveal, hover preview, line draw, cover lift, sliding menu key, reading progress, page cross-fade |

- No 3D library and no build step. Your agent adds the files it needs into your project.
- Each WebGL scene starts after the page has loaded, pauses when it's off screen, and drops to a still version on slow devices.
- With reduced motion, the scenes and scroll effects stay off.
- Examples for React, Next.js, Motion (Framer Motion), GSAP and Lenis are included.

See them running:

```bash
git clone https://github.com/ItzYourHacker/no-beige && cd no-beige
npx serve .
```

Then open `/demo/`. Fluid, ripple, hover preview and image trail need a mouse.

## Install

### Any agent

Needs Node.js. It asks which agents to install for.

```bash
npx skills add ItzYourHacker/no-beige
```

Add `-g` to install it for all your projects, and `-a` to choose the agent, such as `claude-code`, `codex`, `cursor` or `gemini-cli`.

### Claude Code plugin

```text
/plugin install no-beige --marketplace ItzYourHacker/no-beige
```

### By hand

Copy the `plugin/skills/no-beige` folder into the folder your agent reads, such as `.claude/skills/` for Claude Code or `.agents/skills/` for Codex.

## Use

| Agent | Type |
|---|---|
| Claude Code | `/no-beige` |
| Claude Code, installed as a plugin | `/no-beige:no-beige` |
| Codex | `$no-beige` |

Then write your request as usual:

```text
/no-beige this page looks boring, improve it
/no-beige add a ripple to the product photo, nothing else
/no-beige landing page for my bike repair shop
```

It can also load by itself when you say a page looks bland, or ask for animations or 3D.

## What is inside

| File | For |
|---|---|
| [SKILL.md](plugin/skills/no-beige/SKILL.md) | The steps and the rules |
| [references/design.md](plugin/skills/no-beige/references/design.md) | Layout, type, colour, states, dashboards |
| [references/libraries.md](plugin/skills/no-beige/references/libraries.md) | React, Motion, GSAP and Lenis |
| [effects/](plugin/skills/no-beige/effects) | The effects and the page check, as code blocks |

The same code as plain files is in [effects/](effects).

## FAQ

**Is it tested?**
The effects ran in Microsoft Edge on Windows, at desktop and phone size and with reduced motion, without console errors. Safari, Firefox and real phones were not tested. There is no benchmark against other skills yet.

**Does it cost more?**
Yes, a bit. The rules and effect files are text your agent has to read.

**Will it change my brand?**
No. It keeps your logo, brand colours and text unless you ask.

**Can I use it with other design skills?**
Use one per task. Their rules disagree.

**Can I use the effects without an agent?**
Yes. Copy the files from [effects/](effects). The comment at the top of each one shows how.

## Contributing

Got a page that still looks generic? [Open an issue](https://github.com/ItzYourHacker/no-beige/issues/new/choose) with the request and a screenshot. See [CONTRIBUTING.md](CONTRIBUTING.md), the [code of conduct](CODE_OF_CONDUCT.md) and [SECURITY.md](SECURITY.md).

## Credits

[taste-skill](https://github.com/Leonxlnx/taste-skill) and [open-design](https://github.com/nexu-io/open-design) showed what a design skill can cover. The rules and code here are written from scratch. The fluid follows Jos Stam's "Stable Fluids" (1999). The demo uses [Archivo](https://github.com/Omnibus-Type/Archivo) under the SIL Open Font License, and its pictures were drawn for this project.

## License

[MIT](LICENSE)
