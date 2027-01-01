// Writes the files in effects/ into the skill as Markdown pages with one code block each.
// The Claude plugin directory takes text and images only. Edit effects/, then run: node scripts/build.mjs
import fs from 'node:fs'
import path from 'node:path'

const root = path.join(import.meta.dirname, '..')
const titles = {
  'gl.js': 'WebGL runner. Every WebGL effect needs it',
  'particles.js': 'Scroll 3D',
  'fluid.js': 'Fluid',
  'ripple.js': 'Ripple',
  'halftone.js': 'Halftone',
  'scramble.js': 'Text scramble',
  'trail.js': 'Image trail',
  'carousel.js': '3D carousel',
  'fx.css': 'CSS effects',
  'measure.js': 'Measure the open page',
}

export const pages = Object.entries(titles).map(([name, title]) => {
  const code = fs.readFileSync(path.join(root, 'effects', name), 'utf8').replaceAll('\r\n', '\n').trimEnd()
  const use = name === 'measure.js' ? 'Run this block in the page with a browser tool. It changes nothing.' : `Save this block as \`${name}\`, unchanged.`
  return { file: path.join(root, 'plugin/skills/no-beige/effects', `${name.split('.')[0]}.md`), text: `# ${title}\n\n${use}\n\n\`\`\`${path.extname(name).slice(1)}\n${code}\n\`\`\`\n` }
})

if (process.argv[1] === import.meta.filename) {
  for (const { file, text } of pages) {
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, text)
  }
  console.log(`${pages.length} pages written`)
}
