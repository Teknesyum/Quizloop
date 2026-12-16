import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ModuleMeta } from '../src/shared/schema/module'
import { Question } from '../src/shared/schema/question'

interface Draft {
  key: string
  difficulty: 'kolay' | 'orta' | 'zor'
  kind?: 'coktan-secmeli' | 'acik-uclu'
  stem: string
  vurgu?: string[]
  choices?: string[]
  why?: string[]
  beklenen?: string
  steps: string[]
  complexity?: string
  hint?: string
  code: string | { kod: string; md: string }[]
  devam?: string
}

interface Chapter {
  chapter: string
  concept: string
  tell: string
  questions: Draft[]
}

const ID = 'letscode'
const VERSION = '1.1.0'
const STANDART = '1.3.0'
const CODE_FILE = 'cozum.py'
const CREATED = '2026-10-21T00:00:00.000Z'
const KEYS = ['A', 'B', 'C', 'D', 'E'] as const
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const draftDir = join(root, 'scripts', 'letscode')

function sha256(text: string): string {
  return createHash('sha256').update(text.replace(/\r\n/g, '\n'), 'utf8').digest('hex')
}

function canonical(value: unknown): string {
  return JSON.stringify(value, (_k, v) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(
          Object.keys(v)
            .sort()
            .map((k) => [k, v[k]])
        )
      : v
  )
}

const all = readdirSync(draftDir)
  .filter((f) => /^\d{2}-[^.]+(\.\d+)?\.json$/.test(f))
  .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
const files = all.filter((f) => /^\d{2}-[^.]+\.json$/.test(f))
const chapters = files.map((f) => {
  const c = JSON.parse(readFileSync(join(draftDir, f), 'utf8')) as Chapter
  for (const extra of all.filter((x) => x !== f && x.startsWith(f.replace(/\.json$/, '.')))) {
    const more = JSON.parse(readFileSync(join(draftDir, extra), 'utf8')) as { questions: Draft[] }
    c.questions.push(...more.questions)
  }
  return c
})
const lessons = files.map((f, ci) => {
  const p = join(draftDir, 'anlatim', f)
  return existsSync(p)
    ? (JSON.parse(readFileSync(p, 'utf8')) as unknown[])
    : [{ type: 'text', md: chapters[ci]!.tell }]
})
const errors: string[] = []
const ids = new Map<string, string>()
let page = 0

chapters.forEach((c, ci) =>
  c.questions.forEach((d, qi) => {
    if (ids.has(`${ci}:${d.key}`)) errors.push(`${files[ci]} ${d.key}: key repeats`)
    ids.set(
      `${ci}:${d.key}`,
      `${ID}-${String(ci + 1).padStart(2, '0')}${String(qi + 1).padStart(3, '0')}`
    )
  })
)

const blocks = chapters.map((c, ci) =>
  c.questions.flatMap((d) => {
    page += 1
    const id = ids.get(`${ci}:${d.key}`)!
    const fail = (m: string): never[] => {
      errors.push(`${files[ci]} ${d.key}: ${m}`)
      return []
    }
    const kind = d.kind ?? 'coktan-secmeli'
    const stem = { md: d.stem }
    for (const v of d.vurgu ?? []) if (!d.stem.includes(v)) return fail(`vurgu "${v}" not in stem`)
    const devam = d.devam ? ids.get(`${ci}:${d.devam}`) : undefined
    if (d.devam && !devam) return fail(`devam ${d.devam} unknown`)
    const solution = [
      {
        type: 'text',
        md: [
          '**Ana hat**',
          '',
          ...d.steps.map((s, i) => `${i + 1}. ${s}`),
          ...(d.complexity ? ['', `**Karmaşıklık:** ${d.complexity}`] : [])
        ].join('\n')
      },
      ...(d.hint ? [{ type: 'hint', md: d.hint }] : [])
    ]
    let extra: Record<string, unknown> = {}
    let hashed: Record<string, unknown> = { stem, solution }
    if (kind === 'acik-uclu') {
      if (!d.beklenen) return fail('beklenen missing')
      extra = { beklenenCevap: d.beklenen }
      hashed = { ...hashed, beklenenCevap: d.beklenen }
    } else {
      const ch = d.choices ?? []
      const why = d.why ?? []
      if (why.length !== ch.length - 1) return fail('why count does not match the wrong choices')
      if (new Set(ch).size !== ch.length) return fail('choices repeat')
      const at = parseInt(sha256(id).slice(0, 8), 16) % ch.length
      const wrong = ch.slice(1).map((md, w) => ({ md, why: why[w] }))
      const order = [...wrong.slice(0, at), { md: ch[0], why: undefined }, ...wrong.slice(at)]
      const choices = order.map((o, k) => ({ key: KEYS[k], md: o.md }))
      const distractors = Object.fromEntries(
        order.flatMap((o, k) => (o.why ? [[KEYS[k], o.why]] : []))
      )
      extra = { choices, correct: KEYS[at], distractors }
      hashed = { ...hashed, choices, correct: KEYS[at] }
    }
    const parts = typeof d.code === 'string' ? undefined : d.code
    const quote = parts
      ? parts.map((p) => p.kod.trimEnd()).join('\n')
      : (d.code as string).trimEnd()
    if (parts) hashed = { ...hashed, kod: parts }
    const parsed = Question.safeParse({
      id,
      conceptId: c.concept,
      stem,
      kind,
      ...extra,
      solution,
      anlatim: lessons[ci],
      source: { file: CODE_FILE, pages: [page, page], quote, chapter: c.chapter },
      difficulty: d.difficulty,
      tags: ['kod', c.concept],
      vurgu: d.vurgu ?? [],
      ...(devam ? { devam } : {}),
      ...(parts ? { kod: parts } : {}),
      contentHash: sha256(canonical(hashed))
    })
    if (!parsed.success) return fail(parsed.error.issues.map((x) => x.message).join('; '))
    return [parsed.data]
  })
)

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}

const out = join(root, 'modules', ID)
rmSync(out, { recursive: true, force: true })
mkdirSync(join(out, 'blocks'), { recursive: true })
const refs = blocks.map((list, b) => {
  const blockId = String(b + 1).padStart(4, '0')
  const text = JSON.stringify({ blockId, questions: list }, null, 2) + '\n'
  writeFileSync(join(out, 'blocks', `${blockId}.json`), text)
  return { file: `blocks/${blockId}.json`, count: list.length, sha256: sha256(text) }
})
const total = blocks.reduce((n, l) => n + l.length, 0)
const meta = ModuleMeta.parse({
  schemaVersion: 1,
  id: ID,
  name: 'LetsCode: Algoritma Mülakatı',
  version: VERSION,
  standart: STANDART,
  language: 'tr',
  sessionSize: 20,
  description:
    'Mustafa, Serkan, Furkan, Sabit, Mustafa Enes ve Ali Kemal’in hikâyeleriyle özgün algoritma soruları. Tam kod yazdırmaz, yaklaşımı sorar: hangi desen, hangi adım, hangi karmaşıklık. Her sorunun örnek Python çözümü vardır. Lisans: CC BY-SA 4.0.',
  tags: ['algoritma', 'mülakat', 'kod'],
  source: { title: 'Lisans: CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/); Sorular, anlatımlar ve örnek çözümler QuizLoop üretimidir', file: CODE_FILE, pages: page },
  blocks: refs,
  questionCount: total,
  createdAt: CREATED
})
writeFileSync(join(out, 'module.json'), JSON.stringify(meta, null, 2) + '\n')
console.log(`${ID} ${total} soru, ${chapters.length} bölüm -> ${out}`)
