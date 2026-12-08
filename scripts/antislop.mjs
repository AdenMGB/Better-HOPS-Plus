import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, relative, extname } from 'node:path'

const root = process.cwd()
const rulesPath = join(root, 'antislop/rules.json')
const baselinePath = join(root, 'antislop/baseline.json')
const config = JSON.parse(readFileSync(rulesPath, 'utf8'))
const update = process.argv.includes('--update-baseline')

const allow = new Set(config.allow || [])
const ignore = new Set(config.ignorePaths || [])
const extensions = new Set(config.extensions || [])

function walk(dir, out) {
  for (const name of readdirSync(dir)) {
    if (ignore.has(name)) continue
    const full = join(dir, name)
    const st = statSync(full)
    if (st.isDirectory()) {
      walk(full, out)
      continue
    }
    if (!extensions.has(extname(name))) continue
    out.push(full)
  }
}

function lineOf(text, index) {
  return text.slice(0, index).split('\n').length
}

const hits = []
const files = []
walk(root, files)

for (const file of files) {
  const text = readFileSync(file, 'utf8')
  const rel = relative(root, file).split('\\').join('/')
  for (const rule of config.rules) {
    const flags = rule.unicode ? 'gu' : 'g'
    const re = new RegExp(rule.pattern, flags)
    let match
    while ((match = re.exec(text)) !== null) {
      const snippet = match[0].replace(/\s+/g, ' ').trim()
      if (allow.has(snippet)) continue
      hits.push({
        rule: rule.id,
        file: rel,
        line: lineOf(text, match.index),
        match: snippet.slice(0, 180),
      })
      if (match.index === re.lastIndex) re.lastIndex += 1
    }
  }
}

hits.sort((a, b) =>
  a.rule.localeCompare(b.rule) || a.file.localeCompare(b.file) || a.line - b.line,
)

const keyOf = (hit) => `${hit.rule}\t${hit.file}\t${hit.match}`

if (update || !existsSync(baselinePath)) {
  const baseline = {
    version: 1,
    entries: hits.map(({ rule, file, match }) => ({ rule, file, match })),
  }
  writeFileSync(baselinePath, JSON.stringify(baseline, null, 2) + '\n')
  console.log(`Wrote ${baseline.entries.length} anti-slop baseline entries`)
  process.exit(0)
}

const baseline = JSON.parse(readFileSync(baselinePath, 'utf8'))
const known = new Set((baseline.entries || []).map(keyOf))
const novel = hits.filter((hit) => !known.has(keyOf(hit)))

if (novel.length > 0) {
  console.error(`Anti-slop found ${novel.length} new hit(s):`)
  for (const hit of novel) {
    console.error(`  ${hit.rule} ${hit.file}:${hit.line} ${hit.match}`)
  }
  process.exit(1)
}

console.log(`Anti-slop clean (${hits.length} baselined hit(s), 0 new).`)