import { contextBridge, ipcRenderer, webFrame, webUtils } from 'electron'
import {
  CH,
  DESKTOP_CAPABILITIES,
  type InstallConfirm,
  type InstallResult,
  type WorkProgress,
  type QuizloopApi,
  type Settings,
  type UpdateStatus
} from '@shared/ipc'
import type { ChoiceKey } from '@shared/schema/question'

const api: QuizloopApi = {
  capabilities: DESKTOP_CAPABILITIES,
  pathOf: (file) => {
    try {
      return webUtils.getPathForFile(file) || null
    } catch {
      return null
    }
  },
  app: {
    info: () => ipcRenderer.invoke(CH.appInfo),
    onBack: () => () => undefined,
    openSource: () => ipcRenderer.send(CH.appOpenSource),
    share: (text) => ipcRenderer.invoke(CH.appShare, text)
  },
  window: {
    minimize: () => ipcRenderer.send(CH.winMin),
    toggleMaximize: () => ipcRenderer.send(CH.winMax),
    close: () => ipcRenderer.send(CH.winClose),
    isMaximized: () => ipcRenderer.invoke(CH.winIsMax),
    onMaximized: (cb) => {
      const h = (_: unknown, max: boolean): void => cb(max)
      ipcRenderer.on(CH.winMaxChanged, h)
      return () => ipcRenderer.removeListener(CH.winMaxChanged, h)
    }
  },
  settings: {
    get: () => ipcRenderer.invoke(CH.settingsGet),
    set: (patch: Partial<Settings>) => ipcRenderer.invoke(CH.settingsSet, patch),
    pickModulesDir: () => ipcRenderer.invoke(CH.settingsPickDir),
    zoom: (factor: number) => webFrame.setZoomFactor(factor)
  },
  module: {
    list: () => ipcRenderer.invoke(CH.moduleList),
    install: (path: string) => ipcRenderer.invoke(CH.moduleInstall, path),
    installSample: () => ipcRenderer.invoke(CH.moduleInstallSample),
    pick: (kind: 'file' | 'folder') => ipcRenderer.invoke(CH.modulePick, kind),
    onInstalled: (cb) => {
      const h = (_: unknown, r: InstallResult): void => cb(r)
      ipcRenderer.on(CH.moduleInstalled, h)
      return () => ipcRenderer.removeListener(CH.moduleInstalled, h)
    },
    drainOpened: () => ipcRenderer.invoke(CH.moduleDrainOpened),
    onConfirm: (cb) => {
      const h = (_: unknown, c: InstallConfirm): void => cb(c)
      ipcRenderer.on(CH.moduleConfirm, h)
      return () => ipcRenderer.removeListener(CH.moduleConfirm, h)
    },
    answer: (ask: number, yes: boolean) => ipcRenderer.send(CH.moduleAnswer, ask, yes),
    remove: (id: string) => ipcRenderer.invoke(CH.moduleRemove, id),
    reset: (id: string, chapter?: string) => ipcRenderer.invoke(CH.moduleReset, id, chapter),
    chapters: (id: string) => ipcRenderer.invoke(CH.moduleChapters, id),
    questions: (id: string) => ipcRenderer.invoke(CH.moduleQuestions, id),
    question: (id: string, qid: string) => ipcRenderer.invoke(CH.moduleQuestion, id, qid)
  },
  catalog: {
    read: (url: string) => ipcRenderer.invoke(CH.catalogRead, url),
    install: (url: string, id: string) => ipcRenderer.invoke(CH.catalogInstall, url, id),
    refresh: () => ipcRenderer.invoke(CH.catalogRefresh)
  },
  flags: {
    set: (id: string, qid: string, flagged: boolean, note?: string) =>
      ipcRenderer.invoke(CH.flagSet, id, qid, flagged, note),
    export: (id: string) => ipcRenderer.invoke(CH.flagExport, id)
  },
  stars: {
    set: (id: string, qid: string, stars: number | null) =>
      ipcRenderer.invoke(CH.starSet, id, qid, stars),
    get: (id: string, qid: string) => ipcRenderer.invoke(CH.starGet, id, qid)
  },
  update: {
    status: () => ipcRenderer.invoke(CH.updateStatus),
    check: () => ipcRenderer.invoke(CH.updateCheck),
    download: (install: boolean) => ipcRenderer.send(CH.updateDownload, install),
    cancel: () => ipcRenderer.send(CH.updateCancel),
    install: () => ipcRenderer.send(CH.updateInstall),
    open: () => ipcRenderer.send(CH.updateOpen),
    onStatus: (cb) => {
      const h = (_: unknown, s: UpdateStatus): void => cb(s)
      ipcRenderer.on(CH.updateChanged, h)
      return () => ipcRenderer.removeListener(CH.updateChanged, h)
    }
  },
  transfer: {
    exportTo: () => ipcRenderer.invoke(CH.transferExport),
    importFrom: () => ipcRenderer.invoke(CH.transferImport)
  },
  session: {
    start: (moduleId: string, chapter?: string | null, partial?: boolean) =>
      ipcRenderer.invoke(CH.sessionStart, moduleId, chapter ?? null, partial ?? false),
    known: (id: string) => ipcRenderer.invoke(CH.sessionKnown, id),
    reveal: (id: string) => ipcRenderer.invoke(CH.sessionReveal, id),
    solve: (id: string) => ipcRenderer.invoke(CH.sessionSolve, id),
    answer: (id: string, key: ChoiceKey) => ipcRenderer.invoke(CH.sessionAnswer, id, key),
    grade: (id: string, self, ms: number) => ipcRenderer.invoke(CH.sessionGrade, id, self, ms),
    flag: (id: string, note?: string) => ipcRenderer.invoke(CH.sessionFlag, id, note),
    end: (id: string) => ipcRenderer.invoke(CH.sessionEnd, id)
  },
  source: {
    book: (moduleId: string) => ipcRenderer.invoke(CH.sourceBook, moduleId),
    pickBook: (moduleId: string) => ipcRenderer.invoke(CH.sourcePickBook, moduleId),
    forgetBook: (moduleId: string) => ipcRenderer.invoke(CH.sourceForgetBook, moduleId)
  },
  work: {
    onProgress: (cb) => {
      const h = (_: unknown, p: WorkProgress): void => cb(p)
      ipcRenderer.on(CH.workProgress, h)
      return () => ipcRenderer.removeListener(CH.workProgress, h)
    }
  },
  stats: {
    overview: () => ipcRenderer.invoke(CH.statsOverview)
  },
  history: {
    recent: (limit?: number) => ipcRenderer.invoke(CH.historyRecent, limit),
    page: (offset: number, limit?: number) => ipcRenderer.invoke(CH.historyPage, offset, limit)
  }
}

contextBridge.exposeInMainWorld('quizloop', api)
