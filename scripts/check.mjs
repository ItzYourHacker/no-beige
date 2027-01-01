// Checks the skill header, the plugin files, the effect files and local links in the docs.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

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
const css = read(`${skill}/effects/fx.css`)
for (const [, file] of text.matchAll(/`(?:effects\/)?([a-z]+\.(?:js|css))`/g)) {
  if (!['effects', 'tools'].some((dir) => fs.existsSync(path.join(root, skill, dir, file)))) problems.push(`SKILL.md: no effect file ${file}`)
}
for (const [, name] of text.matchAll(/`(\.fx-[a-z-]+)`/g)) {
  if (!css.includes(name)) problems.push(`SKILL.md: ${name} is not in fx.css`)
}
for (const file of fs.readdirSync(path.join(root, skill, 'effects')).filter((name) => name.endsWith('.js'))) {
  execFileSync(process.execPath, ['--check', '--experimental-default-type=module', path.join(root, skill, 'effects', file)])
}

execFileSync(process.execPath, ['--check', path.join(root, skill, 'tools/measure.js')])

const docs = ['README.md', `${skill}/SKILL.md`, `${skill}/references/design.md`, `${skill}/references/libraries.md`]
for (const file of docs) {
  for (const [, link] of read(file).matchAll(/(?:\]\(|src="|srcset=")([^)#"\s]+)/g)) {
    if (!/^[a-z]+:/.test(link) && link !== 'still.webp' && !fs.existsSync(path.join(root, path.dirname(file), link))) problems.push(`${file}: broken link ${link}`)
  }
}

if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log('ok')
