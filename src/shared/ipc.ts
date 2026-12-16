import type {
  Choice,
  ChoiceKey,
  KodParca,
  QuestionKind,
  SolutionBlock,
  Source,
  Stem
} from './schema/question'

export type SelfAssess = 1 | 2 | 3
export type FsrsRating = 1 | 2 | 3 | 4

export interface ChapterSummary {
  chapter: string
  assetBase: string
  total: number
  dueToday: number
  unseen: number
  retired: number
  learning: number
  retiredToday: number
  partial: number
  goal: ModuleGoal | null
}

export interface ModuleGoal {
  days: number
  daily: number
  daysLeft: number
  until: string
  perDay: boolean
}

export interface GoalSetting {
  days: number
  until: string
  perDay?: number
}

export const SAMPLE_IDS: readonly string[] = ['arapca', 'genel-kultur', 'ingilizce-lite']

export const GOAL_DAYS = [7, 21, 30, 90, 365, 1095] as const

export function goalKey(moduleId: string, chapter: string | null): string {
  return chapter === null ? moduleId : `${moduleId}/${chapter}`
}

export interface ModuleSummary {
  id: string
  name: string
  version: string
  path: string
  assetBase: string
  tags: string[]
  questionCount: number
  dueToday: number
  unseen: number
  retired: number
  learning: number
  retiredToday: number
  partial: number
  used: string | null
  lastChapter: string | null
  goal: ModuleGoal | null
}

export interface QuestionView {
  questionId: string
  index: number
  total: number
  left: number
  stem: Stem
  kind: QuestionKind
  choices: Choice[]
  difficulty: string
  tags: string[]
  vurgu: string[]
  assetBase: string
  relearn: boolean
  anlatim?: SolutionBlock[]
  kaynak?: { sayfa: number; pdfSayfa?: number }
}

export interface AnswerResult {
  correct: boolean
  key?: ChoiceKey
  beklenenCevap?: string
  explanation?: string
  distractors?: Partial<Record<ChoiceKey, string>>
  correctKey?: ChoiceKey
  solution?: SolutionBlock[]
  source?: Source
  kod?: KodParca[]
  wrongPicks: number
}

export interface GradeResult {
  rating: FsrsRating
  dueAt: string
  retired: boolean
  scoreDelta: number
  next: QuestionView | null
}

export interface SessionSummary {
  sessionId: string
  moduleId: string
  seen: number
  correctFirstTry: number
  score: number
  retired: number
  partial: number
  relearned: number
  startedAt: string
  endedAt: string
}

export interface StatsOverview {
  modules: number
  cards: number
  dueToday: number
  reviewsTotal: number
  reviews7d: number
  retired: number
  streakDays: number
  perDay: { day: string; reviews: number; correct: number }[]
  states: Record<CardStatus, number>
  progress: { id: string; name: string; total: number; seen: number; retired: number }[]
}

export interface RecentSession {
  sessionId: string
  moduleId: string
  name: string
  chapter: string | null
  mixed: boolean
  startedAt: string
  endedAt: string | null
  seen: number
  correct: number
  total: number
  retired: number
}

export interface HistoryItem {
  id: number
  moduleId: string
  moduleName: string
  questionId: string
  chapter: string | null
  kind: QuestionKind | null
  stem: string
  answer: ChoiceKey | null
  correctKey: ChoiceKey | null
  correct: boolean
  ts: string
  durationMs: number
}

export interface HistoryPage {
  items: HistoryItem[]
  total: number
  offset: number
}

export const HISTORY_PAGE = 50

export type CardStatus = 'yeni' | 'ogreniyor' | 'tekrar' | 'emekli'

export interface BankRow {
  questionId: string
  chapter: string | null
  kind: QuestionKind
  difficulty: string
  stem: string
  status: CardStatus
  due: string | null
  flagged: boolean
  note: string | null
  stars: number | null
}

export interface BankQuestion {
  questionId: string
  stem: Stem
  kind: QuestionKind
  choices: Choice[]
  correct?: ChoiceKey
  beklenenCevap?: string
  solution: SolutionBlock[]
  source: Source
  tags: string[]
  assetBase: string
}

export interface FlagExport {
  ok: boolean
  path?: string
  count?: number
}

export interface UpdateStatus {
  state:
    | 'idle'
    | 'checking'
    | 'none'
    | 'available'
    | 'downloading'
    | 'ready'
    | 'notice'
    | 'updated'
    | 'error'
  version?: string
  percent?: number
  url?: string
  error?: string
}

export interface TransferResult {
  ok: boolean
  path?: string
  modules?: number
  error?: string
}

export interface Settings {
  dayStartHour: number
  modulesDir: string | null
  typerSpeed: 'slow' | 'normal' | 'fast' | 'off'
  sessionLimit: number
  soundOn: boolean
  fontScale: number
  autoUpdate: boolean
  bookAuto: boolean
  autoChoices: boolean
  welcomeSeen: boolean
  newsSeen: string
  samplesUsed: boolean
  defaults: string[]
  goals: Record<string, GoalSetting>
  goalNotify: boolean
  goalTimes: string[]
  theme: string
  order: Record<string, string[]>
  catalogs: CatalogSetting[]
}

export interface CatalogSetting {
  url: string
  name: string
  publisher: string
  channels: string[]
}

export interface CatalogChannelView {
  id: string
  name: string
  description: string | null
  version: string
  size: number
  questionCount: number | null
}

export interface CatalogView {
  url: string
  name: string
  publisher: string
  contact: string | null
  channels: CatalogChannelView[]
}

export interface CatalogRead {
  ok: boolean
  catalog?: CatalogView
  fault?: string
}

export interface CatalogRefresh {
  updated: { moduleId: string; name: string; version: string }[]
  failed: number
}

export const FONT_SCALES = [0.9, 1, 1.1, 1.25, 1.4, 1.6] as const

export type WorkTask = 'install' | 'remove' | 'export' | 'import'
export type WorkStep =
  | 'read'
  | 'unpack'
  | 'write'
  | 'extract'
  | 'verify'
  | 'copy'
  | 'sync'
  | 'remove'
  | 'database'
  | 'done'
  | 'failed'
export type WorkStatus = 'running' | 'done' | 'error'

export interface WorkProgress {
  task: WorkTask
  step: WorkStep
  done: number
  total: number
  percent: number
  status: WorkStatus
}

export interface VersionChange {
  moduleId: string
  name: string
  from: string
  to: string
  newer: boolean
}

export interface InstallConfirm extends VersionChange {
  ask: number
}

export interface InstallResult {
  ok: boolean
  cancelled?: boolean
  moduleId?: string
  name?: string
  questionCount?: number
  updated?: number
  reset?: number
  orphaned?: number
  error?: string
}

export interface BookPartLink {
  bolum: number
  ilkSayfa: number
  sonSayfa: number
  url: string
}

export interface SourceBook {
  available: boolean
  url: string | null
  path: string | null
  sayfaOfseti: number
  pages: number | null
  parts?: BookPartLink[] | null
  sagdanSola?: boolean
  file?: string | null
}

export interface IntegrityReport {
  ok: boolean
  detail: string
}

export const SOURCE_URL = 'https://github.com/Teknesyum/Quizloop'
export const SHARE_URL = 'https://teknesyum.github.io/Quizloop/'
export const DOWNLOAD_URL = `${SOURCE_URL}/releases/latest`
export const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.teknesyum.QuizLoop'
export function shareMessage(text: string): string {
  return `${String(text).slice(0, 1200)}

Android: ${PLAY_URL}

Web: ${SHARE_URL}

Windows · macOS · Linux: ${DOWNLOAD_URL}`
}
export type ShareResult = 'shared' | 'copied' | 'cancelled'

export interface Capabilities {
  windowChrome: boolean
  shortcuts: boolean
  pinchZoom: boolean
  backButton: boolean
  updater: boolean
  folders: boolean
  settingsFile: boolean
  packageImport: boolean
  catalogs: boolean
}

export const DESKTOP_CAPABILITIES: Capabilities = {
  windowChrome: true,
  shortcuts: true,
  pinchZoom: false,
  backButton: false,
  updater: true,
  folders: true,
  settingsFile: true,
  packageImport: false,
  catalogs: true
}

export interface Reminder {
  id: number
  at: number
  title: string
  body: string
  moduleId?: string
}

export interface QuizloopApi {
  capabilities: Capabilities
  notify?: {
    ask(): Promise<boolean>
    plan(items: Reminder[]): Promise<void>
    onTap(cb: (moduleId: string | null) => void): () => void
  }
  pathOf(file: File): string | null
  app: {
    info(): Promise<{
      version: string
      platform: NodeJS.Platform | 'web'
      integrity: IntegrityReport
    }>
    onBack(cb: () => void): () => void
    openSource(): void
    share(text: string): Promise<ShareResult>
  }
  window: {
    minimize(): void
    toggleMaximize(): void
    close(): void
    isMaximized(): Promise<boolean>
    onMaximized(cb: (max: boolean) => void): () => void
  }
  settings: {
    get(): Promise<Settings>
    set(patch: Partial<Settings>): Promise<Settings>
    zoom(factor: number): void
    pickModulesDir(): Promise<string | null>
  }
  module: {
    list(): Promise<ModuleSummary[]>
    install(path: string): Promise<InstallResult>
    installSample(): Promise<InstallResult>
    pick(kind: 'file' | 'folder'): Promise<InstallResult | null>
    onInstalled(cb: (r: InstallResult) => void): () => void
    drainOpened(): Promise<void>
    onConfirm(cb: (c: InstallConfirm) => void): () => void
    answer(ask: number, yes: boolean): void
    remove(moduleId: string): Promise<void>
    reset(moduleId: string, chapter?: string): Promise<void>
    chapters(moduleId: string): Promise<ChapterSummary[]>
    questions(moduleId: string): Promise<BankRow[]>
    question(moduleId: string, questionId: string): Promise<BankQuestion | null>
  }
  catalog: {
    read(url: string): Promise<CatalogRead>
    install(url: string, channelId: string): Promise<InstallResult>
    refresh(): Promise<CatalogRefresh>
  }
  flags: {
    set(moduleId: string, questionId: string, flagged: boolean, note?: string): Promise<void>
    export(moduleId: string): Promise<FlagExport>
  }
  stars: {
    set(moduleId: string, questionId: string, stars: number | null): Promise<void>
    get(moduleId: string, questionId: string): Promise<number | null>
  }
  update: {
    status(): Promise<UpdateStatus>
    check(): Promise<UpdateStatus>
    download(install: boolean): void
    cancel(): void
    install(): void
    open(): void
    onStatus(cb: (s: UpdateStatus) => void): () => void
  }
  transfer: {
    exportTo(): Promise<TransferResult>
    importFrom(): Promise<TransferResult>
  }
  session: {
    start(
      moduleId: string,
      chapter?: string | null,
      partial?: boolean
    ): Promise<{ sessionId: string; first: QuestionView | null; total: number }>
    known(sessionId: string): Promise<void>
    reveal(sessionId: string): Promise<AnswerResult | null>
    solve(sessionId: string): Promise<AnswerResult>
    answer(sessionId: string, key: ChoiceKey): Promise<AnswerResult>
    grade(sessionId: string, selfAssess: SelfAssess, durationMs: number): Promise<GradeResult>
    flag(sessionId: string, note?: string): Promise<void>
    end(sessionId: string): Promise<SessionSummary>
  }
  source: {
    book(moduleId: string): Promise<SourceBook>
    pickBook(moduleId: string): Promise<SourceBook>
    forgetBook(moduleId: string): Promise<SourceBook>
  }
  work: {
    onProgress(cb: (p: WorkProgress) => void): () => void
  }
  stats: {
    overview(): Promise<StatsOverview>
  }
  history: {
    recent(limit?: number): Promise<RecentSession[]>
    page(offset: number, limit?: number): Promise<HistoryPage>
  }
}

export const CH = {
  appInfo: 'app:info',
  appOpenSource: 'app:openSource',
  appShare: 'app:share',
  winMin: 'window:minimize',
  winMax: 'window:toggleMaximize',
  winClose: 'window:close',
  winIsMax: 'window:isMaximized',
  winMaxChanged: 'window:maximizedChanged',
  settingsGet: 'settings:get',
  settingsSet: 'settings:set',
  settingsPickDir: 'settings:pickModulesDir',
  moduleList: 'module:list',
  moduleInstall: 'module:install',
  moduleInstallSample: 'module:installSample',
  modulePick: 'module:pick',
  moduleInstalled: 'module:installed',
  moduleConfirm: 'module:confirm',
  moduleAnswer: 'module:answer',
  workProgress: 'work:progress',
  moduleDrainOpened: 'module:drainOpened',
  moduleRemove: 'module:remove',
  moduleReset: 'module:reset',
  moduleChapters: 'module:chapters',
  moduleQuestions: 'module:questions',
  moduleQuestion: 'module:question',
  catalogRead: 'catalog:read',
  catalogInstall: 'catalog:install',
  catalogRefresh: 'catalog:refresh',
  flagSet: 'flags:set',
  starSet: 'stars:set',
  starGet: 'stars:get',
  flagExport: 'flags:export',
  updateStatus: 'update:status',
  updateCheck: 'update:check',
  updateDownload: 'update:download',
  updateCancel: 'update:cancel',
  updateInstall: 'update:install',
  updateOpen: 'update:open',
  updateChanged: 'update:changed',
  transferExport: 'transfer:export',
  transferImport: 'transfer:import',
  sessionStart: 'session:start',
  sessionKnown: 'session:known',
  sessionReveal: 'session:reveal',
  sessionSolve: 'session:solve',
  sessionAnswer: 'session:answer',
  sessionGrade: 'session:grade',
  sessionFlag: 'session:flag',
  sessionEnd: 'session:end',
  sourceBook: 'source:book',
  sourcePickBook: 'source:pickBook',
  sourceForgetBook: 'source:forgetBook',
  statsOverview: 'stats:overview',
  historyRecent: 'history:recent',
  historyPage: 'history:page'
} as const
