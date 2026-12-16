import { useEffect, useMemo, useState } from 'react'
import { tinykeys } from 'tinykeys'
import { ScaleSwitch } from '../../../teknesyum-ui/ustcubuk/ScaleSwitch'
import { LangSwitch, TitleBar } from '../../../teknesyum-ui/ustcubuk/TitleBar'
import { runBack } from './back'
import { onRemindTap, remind } from './remind'
import { Confirm } from './components/Confirm'
import { ContactDialog } from '@renderer/components/ContactDialog'
import { ReportButton } from '@renderer/components/ReportButton'
import { TopMenu } from './components/TopMenu'
import { useUpdateTools } from './components/UpdateTools'
import { WhatsNew } from './components/WhatsNew'
import { newsSince } from '@shared/news'
import { useBookWarmup } from './components/bookdoc'
import { useUpdate } from './hooks/useUpdate'
import { Toasts } from './components/Toast'
import { Welcome } from './components/Welcome'
import { WorkProgress } from './components/WorkProgress'
import { installedText, lang, setLang, t } from './i18n'
import { Bank } from './screens/Bank'
import { Chapters } from './screens/Chapters'
import { Library } from './screens/Library'
import { Session } from './screens/Session'
import { Settings } from './screens/Settings'
import { Goals } from './screens/Goals'
import { Stats } from './screens/Stats'
import { Catalogs } from './screens/Catalogs'
import { History } from './screens/History'
import { refreshCatalogs } from './catalog'
import { nextScale, scaleLabels } from './scale'
import { applyTheme } from '@renderer/theme'
import { useApp, type Route } from './store/app'
import { useSession } from './store/session'
import logo from '../../../resources/icon.png'
import { FONT_SCALES, type InstallConfirm } from '@shared/ipc'

const GITHUB = 'https://github.com/Teknesyum'
const SPONSOR = 'https://github.com/sponsors/Teknesyum'
const CATALOG_POLL_MS = 3_600_000

const NAV: { route: Route; label: string }[] = [
  { route: { name: 'library' }, label: t('nav.library') },
  { route: { name: 'goals' }, label: t('nav.goals') },
  { route: { name: 'stats' }, label: t('nav.stats') },
  { route: { name: 'settings' }, label: t('nav.settings') }
]

const TABS = NAV.map((n) => ({ id: n.route.name, label: n.label }))

export default function App(): React.JSX.Element {
  const route = useApp((s) => s.route)
  const go = useApp((s) => s.go)
  const loadSettings = useApp((s) => s.loadSettings)
  const loadInfo = useApp((s) => s.loadInfo)
  const settings = useApp((s) => s.settings)
  const saveSettings = useApp((s) => s.saveSettings)
  const scale = settings?.fontScale ?? 1
  const theme = settings?.theme

  useEffect(() => {
    if (theme) applyTheme(theme)
  }, [theme])
  const help = useApp((s) => s.help)
  const showHelp = useApp((s) => s.showHelp)
  const welcome = help || (settings !== null && !settings.welcomeSeen)
  const info = useApp((s) => s.info)
  const news = useApp((s) => s.news)
  const showNews = useApp((s) => s.showNews)
  const current = info?.version ?? ''
  const fresh = settings !== null && !settings.welcomeSeen
  const unseen = useMemo(
    () => (settings && current && !fresh ? newsSince(settings.newsSeen, current) : []),
    [settings, current, fresh]
  )
  const told = news && current ? newsSince('', current) : unseen
  useEffect(() => {
    if (fresh && current && settings.newsSeen !== current) void saveSettings({ newsSeen: current })
  }, [fresh, current, settings, saveSettings])
  const [max, setMax] = useState(false)
  const [changes, setChanges] = useState<InstallConfirm[]>([])
  const change = changes[0]
  useBookWarmup(route.name === 'session' || route.name === 'bank' ? route.moduleId : null)

  useEffect(() => {
    const onBrand = (e: MouseEvent): void => {
      const hit = (e.target as Element | null)?.closest('.tk-titlebar__name, .tk-titlebar__logo')
      if (!hit) return
      void (async () => {
        const live = useSession.getState()
        if (live.sessionId) await live.end()
        live.reset()
        useApp.getState().go({ name: 'library' })
      })()
    }
    document.addEventListener('click', onBrand)
    return () => document.removeEventListener('click', onBrand)
  }, [])

  const caps = window.quizloop.capabilities
  const tools = useUpdateTools()
  const up = useUpdate()
  const autoUpdate = settings?.autoUpdate === true

  useEffect(() => {
    if (autoUpdate && up.state === 'ready' && route.name !== 'session')
      window.quizloop.update.install()
  }, [autoUpdate, up.state, route.name])

  useEffect(
    () =>
      window.quizloop.app.onBack(() => {
        if (runBack()) return
        const at = useApp.getState().route
        if (at.name === 'library') window.quizloop.window.close()
        else if (at.name === 'session') go({ name: 'chapters', moduleId: at.moduleId })
        else go({ name: 'library' })
      }),
    [go]
  )

  useEffect(() => {
    window.quizloop.window.isMaximized().then(setMax)
    return window.quizloop.window.onMaximized(setMax)
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [])

  const goalNotify = settings?.goalNotify
  const times = settings?.goalTimes.join(',')
  const modules = useApp((s) => s.modules)
  useEffect(() => {
    if (!goalNotify || !modules) return
    remind(modules)
    const id = window.setInterval(() => remind(useApp.getState().modules ?? []), 60_000)
    return () => window.clearInterval(id)
  }, [goalNotify, modules, times])

  useEffect(
    () =>
      onRemindTap((moduleId) => {
        const app = useApp.getState()
        if (moduleId && app.modules?.some((m) => m.id === moduleId))
          app.go({ name: 'session', moduleId, chapter: null })
        else app.go({ name: 'goals' })
      }),
    []
  )

  useEffect(() => {
    loadSettings()
    loadInfo()
  }, [loadSettings, loadInfo])

  const subscribed = caps.catalogs && (settings?.catalogs ?? []).some((s) => s.channels.length > 0)
  const quiet = route.name !== 'session'
  useEffect(() => {
    if (!subscribed || !quiet) return
    void refreshCatalogs()
    const id = window.setInterval(() => void refreshCatalogs(), CATALOG_POLL_MS)
    return () => window.clearInterval(id)
  }, [subscribed, quiet])

  useEffect(() => {
    const off = window.quizloop.module.onInstalled((r) => {
      const { toast, loadModules } = useApp.getState()
      if (r.cancelled) return
      if (r.ok) {
        toast('success', installedText(r))
        go({ name: 'library' })
      } else toast('danger', `${t('library.installFailed')}: ${r.error ?? ''}`)
      loadModules()
    })
    window.quizloop.module.drainOpened()
    return off
  }, [go])

  useEffect(() => window.quizloop.module.onConfirm((c) => setChanges((list) => [...list, c])), [])

  const answer = (yes: boolean): void => {
    if (!change) return
    window.quizloop.module.answer(change.ask, yes)
    setChanges((list) => list.slice(1))
  }

  useEffect(() => {
    window.quizloop.settings.zoom(scale)
  }, [scale])

  useEffect(() => {
    const step = (dir: number): void => {
      const next = nextScale(scale, dir)
      if (next !== scale) saveSettings({ fontScale: next })
    }
    return tinykeys(window, {
      '$mod+Equal': (e) => {
        e.preventDefault()
        step(1)
      },
      '$mod+Minus': (e) => {
        e.preventDefault()
        step(-1)
      },
      '$mod+Digit0': (e) => {
        e.preventDefault()
        if (scale !== 1) saveSettings({ fontScale: 1 })
      }
    })
  }, [scale, saveSettings])

  const inSession = route.name === 'session'
  const win = window.quizloop.window

  return (
    <div
      className="ql-shell"
      data-chrome={caps.windowChrome ? 'window' : 'none'}
      data-keys={caps.shortcuts ? 'on' : 'off'}
    >
      <TitleBar
        first="Quiz"
        second="Loop"
        logo={logo}
        links={{ brand: GITHUB, sponsor: SPONSOR }}
        labels={{
          sponsor: t('sig.support'),
          sponsorTitle: t('sig.supportTitle'),
          brand: t('sig.brand'),
          brandTitle: t('sig.brandTitle'),
          minimize: t('win.minimize'),
          maximize: t('win.maximize'),
          restore: t('win.restore'),
          close: t('win.close'),
          tabs: t('app.name')
        }}
        maximized={max}
        tabs={inSession ? undefined : TABS}
        current={
          route.name === 'goals' || route.name === 'stats' || route.name === 'settings'
            ? route.name
            : 'library'
        }
        onTab={(id) => {
          const n = NAV.find((x) => x.route.name === id)
          if (n) go(n.route)
        }}
        version={caps.updater ? tools.version : tools.label}
        update={caps.updater ? tools.update : undefined}
        scale={
          caps.windowChrome ? (
            <ScaleSwitch
              scale={scale}
              steps={FONT_SCALES}
              labels={scaleLabels()}
              onChange={(next) => saveSettings({ fontScale: next })}
            />
          ) : undefined
        }
        language={
          caps.windowChrome ? (
            <LangSwitch lang={lang} label={t('lang.label')} onChange={setLang} />
          ) : (
            <TopMenu
              scale={scale}
              lang={lang}
              links={{ brand: GITHUB, sponsor: SPONSOR }}
              onScale={(next) => saveSettings({ fontScale: next })}
              onLang={setLang}
            />
          )
        }
        onMinimize={() => win.minimize()}
        onMaximize={() => win.toggleMaximize()}
        onClose={() => win.close()}
      />
      <div className="ql-body">
        <main className="ql-main" key={route.name}>
          {route.name === 'library' && <Library />}
          {route.name === 'goals' && <Goals />}
          {route.name === 'stats' && <Stats />}
          {route.name === 'settings' && <Settings />}
          {route.name === 'catalogs' && <Catalogs />}
          {route.name === 'history' && <History />}
          {route.name === 'chapters' && <Chapters moduleId={route.moduleId} />}
          {route.name === 'bank' && <Bank moduleId={route.moduleId} filter={route.filter} />}
          {route.name === 'session' && (
            <Session
              moduleId={route.moduleId}
              chapter={route.chapter ?? null}
              partial={route.partial ?? false}
              hyper={route.hyper ?? false}
            />
          )}
        </main>
      </div>
      {welcome && (
        <Welcome
          onClose={() => {
            showHelp(false)
            if (!settings?.welcomeSeen) saveSettings({ welcomeSeen: true })
          }}
        />
      )}
      {!welcome && told.length > 0 && (
        <WhatsNew
          entries={told}
          onClose={() => {
            showNews(false)
            if (current && settings?.newsSeen !== current) void saveSettings({ newsSeen: current })
          }}
        />
      )}
      <WorkProgress />
      {change && (
        <Confirm
          title={t('library.downgradeConfirmTitle', { name: change.name })}
          text={t('library.updateConfirmText', { from: change.from, to: change.to })}
          yes={t('library.downgradeConfirmYes')}
          onYes={() => answer(true)}
          onNo={() => answer(false)}
        />
      )}
      <ReportButton />
      <ContactDialog />
      <Toasts />
    </div>
  )
}
