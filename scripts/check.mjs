// Checks the skill header, the plugin files, the effect files and local links in the docs.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { pages } from './build.mjs'

const root = path.join(import.meta.dirname, '..')
const skill = 'plugin/skills/no-beige'
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8').replaceAll('\r\n', '\n')
const problems = []

const text = read(`${skill}/SKILL.md`)
const header = /^---\nname: (.+)\ndescription: >\n([\s\S]+?)\n---\n/.exec(text)
if (header?.[1] !== 'no-beige') problems.push('SKILL.md: name must be "no-beige", followed by a description')
else if (header[2].replace(/\s+/g, ' ').trim().length > 1024) problems.push('SKILL.md: description is over 1024 characters')

for (const file of ['plugin/.claude-plugin/plugin.json', '.claude-plugin/marketplace.json']) {
  try { JSON.parse(read(file)) } catch (error) { problems.push(`${file}: ${error.message}`) }
}

// Every file and class the skill names must exist.
const css = read('effects/fx.css')
for (const [, file] of text.matchAll(/`(?:effects\/)?([a-z]+\.(?:js|css))`/g)) {
  if (!fs.existsSync(path.join(root, 'effects', file))) problems.push(`SKILL.md: no effect file ${file}`)
}
for (const [, name] of text.matchAll(/`(\.fx-[a-z-]+)`/g)) {
  if (!css.includes(name)) problems.push(`SKILL.md: ${name} is not in fx.css`)
}
for (const file of fs.readdirSync(path.join(root, 'effects')).filter((name) => name.endsWith('.js'))) {
  execFileSync(process.execPath, ['--check', '--experimental-default-type=module', path.join(root, 'effects', file)])
}


// The plugin directory takes Markdown, JSON, a license and images only, and the code pages must match effects/.
for (const entry of fs.readdirSync(path.join(root, 'plugin'), { recursive: true, withFileTypes: true })) {
  if (entry.isFile() && !/\.(md|json|png)$|^LICENSE$/.test(entry.name)) problems.push(`plugin: ${entry.name} is not allowed in the directory`)
  // The directory refuses a plugin with an icon when its text names an image file.
  if (/\.md$/.test(entry.name) && /\.(png|jpe?g|gif|webp|ico|svg|avif|woff2?)\b/i.test(fs.readFileSync(path.join(entry.parentPath, entry.name), 'utf8'))) problems.push(`plugin: ${entry.name} names an image or font file`)
  // Words the directory's text check refuses, even where they are harmless.
  const refused = /\b(install\w*|download\w*|npm|npx|yarn|pnpm|curl|wget|package\.json|terminal|hooks?|CLAUDE\.md|AGENTS\.md|run with)\b|\$\{|@[a-z]+\/[a-z]|`[\w/-]+` \d+\.\d|from "[a-z@]|import\("[a-z@]|\.mcp|\.env\b|&#\d/i.exec(/\.(md|json)$/.test(entry.name) ? fs.readFileSync(path.join(entry.parentPath, entry.name), 'utf8') : '')
  if (refused) problems.push(`plugin: ${entry.name} contains "${refused[0]}"`)
}
for (const { file, text: page } of pages) {
  const name = path.relative(root, file).replaceAll('\\', '/')
  if (!fs.existsSync(file) || read(name) !== page) problems.push(`${name}: run node scripts/build.mjs`)
}

const docs = ['README.md', `${skill}/SKILL.md`, `${skill}/references/design.md`, `${skill}/references/libraries.md`]
for (const file of docs) {
  for (const [, link] of read(file).matchAll(/(?:\]\(|src="|srcset=")([^)#"\s]+)/g)) {
    if (!/^[a-z]+:/.test(link) && !fs.existsSync(path.join(root, path.dirname(file), link))) problems.push(`${file}: broken link ${link}`)
  }
}

if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log('ok')
