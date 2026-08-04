import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { BarChart3, BriefcaseBusiness, ChevronLeft, ChevronRight, Command, KanbanSquare, LogIn, LogOut, Menu, Moon, Plus, Search, Sun } from 'lucide-react'
import { JobModal } from './components/JobModal'
import { LoadingState } from './components/States'
import type { Job } from './types'
import './App.css'

const Dashboard = lazy(() => import('./pages/Dashboard').then((module) => ({ default: module.Dashboard })))
const Pipeline = lazy(() => import('./pages/Pipeline').then((module) => ({ default: module.Pipeline })))
const Applications = lazy(() => import('./pages/Applications').then((module) => ({ default: module.Applications })))

type Theme = 'light' | 'dark'

const navigation = [
  { to: '/dashboard', label: 'Overview', icon: BarChart3 },
  { to: '/pipeline', label: 'Pipeline', icon: KanbanSquare },
  { to: '/applications', label: 'Applications', icon: BriefcaseBusiness },
]
const titles: Record<string, { eyebrow: string; title: string }> = {
  '/dashboard': { eyebrow: 'Command center', title: 'Your job search, at a glance' },
  '/pipeline': { eyebrow: 'Momentum', title: 'Move opportunities forward' },
  '/applications': { eyebrow: 'Opportunity library', title: 'Every application, organized' },
}

function preferredTheme(): Theme {
  const saved = localStorage.getItem('orbit-theme')
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

export default function App() {
  const queryClient = useQueryClient()
  const searchRef = useRef<HTMLInputElement>(null)
  const initialPath = navigation.some(({ to }) => to === window.location.pathname) ? window.location.pathname : '/dashboard'
  const [path, setPath] = useState(initialPath)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => localStorage.getItem('orbit-sidebar-collapsed') === 'true')
  const [theme, setTheme] = useState<Theme>(preferredTheme)
  const [globalQuery, setGlobalQuery] = useState('')
  const [signedOut, setSignedOut] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingJob, setEditingJob] = useState<Job | null>(null)
  const heading = titles[path] ?? titles['/dashboard']

  const openJob = (job?: Job) => {
    setEditingJob(job ?? null)
    setModalOpen(true)
  }

  const navigate = useCallback((nextPath: string) => {
    window.history.pushState({}, '', nextPath)
    setPath(nextPath)
    setMobileMenuOpen(false)
  }, [])

  const updateSearch = (value: string) => {
    setGlobalQuery(value)
    if (value && path !== '/applications') navigate('/applications')
  }

  const toggleTheme = () => setTheme((current) => current === 'dark' ? 'light' : 'dark')
  const toggleSidebar = () => setSidebarCollapsed((current) => {
    localStorage.setItem('orbit-sidebar-collapsed', String(!current))
    return !current
  })

  const logout = () => {
    setMobileMenuOpen(false)
    setModalOpen(false)
    setEditingJob(null)
    setGlobalQuery('')
    queryClient.clear()
    setSignedOut(true)
  }

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    localStorage.setItem('orbit-theme', theme)
  }, [theme])

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname)
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !signedOut) {
        event.preventDefault()
        searchRef.current?.focus()
      }
      if (event.key === 'Escape') {
        setMobileMenuOpen(false)
        if (document.activeElement === searchRef.current && globalQuery) setGlobalQuery('')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [globalQuery, signedOut])

  if (signedOut) {
    return <main className="signed-out">
      <button className="signed-out__theme icon-button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>
      <section className="signed-out__card">
        <div className="brand__mark"><Command size={24} /></div>
        <span className="eyebrow">Session complete</span>
        <h1>You’re signed out</h1>
        <p>Your local workspace state and cached application data have been cleared from this browser session.</p>
        <button className="button button--primary" onClick={() => setSignedOut(false)}><LogIn size={17} />Return to workspace</button>
        <small>Orbit does not yet use server-side authentication.</small>
      </section>
    </main>
  }

  return <div className={`app-shell ${sidebarCollapsed ? 'app-shell--collapsed' : ''}`}>
    <aside className={`sidebar ${mobileMenuOpen ? 'sidebar--open' : ''}`}>
      <div className="brand"><div className="brand__mark"><Command size={19} /></div><div><strong>Orbit</strong><span>Job command center</span></div></div>
      <button className="sidebar__collapse icon-button" onClick={toggleSidebar} aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}>{sidebarCollapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}</button>
      <nav className="nav" aria-label="Workspace navigation"><span className="nav__label">Workspace</span>{navigation.map(({ to, label, icon: Icon }) => <button key={to} onClick={() => navigate(to)} className={`nav__item ${path === to ? 'nav__item--active' : ''}`} aria-current={path === to ? 'page' : undefined} title={sidebarCollapsed ? label : undefined}><Icon size={18} /><span>{label}</span></button>)}</nav>
      <div className="sidebar__insight"><strong>Stay in motion</strong><p>Small, consistent follow-ups create remarkable outcomes.</p></div>
      <div className="sidebar__utilities"><button onClick={toggleTheme} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}<span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span></button><button className="sidebar__logout" onClick={logout} title="Log out"><LogOut size={17} /><span>Log out</span></button></div>
      <div className="profile"><div className="avatar">JK</div><div><strong>Jaffer Kimitei</strong><span>Career workspace</span></div></div>
    </aside>
    {mobileMenuOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMobileMenuOpen(false)} />}
    <main className="main"><header className="topbar"><button className="menu-button icon-button" onClick={() => setMobileMenuOpen((open) => !open)} aria-label="Toggle navigation" aria-expanded={mobileMenuOpen}><Menu /></button><div className="topbar__title"><span>{heading.eyebrow}</span><h1>{heading.title}</h1></div><div className="topbar__actions"><label className="global-search"><Search size={18} /><input ref={searchRef} value={globalQuery} onChange={(event) => updateSearch(event.target.value)} onFocus={() => path !== '/applications' && navigate('/applications')} placeholder="Search applications" aria-label="Search applications" /><kbd><span>⌘</span>K</kbd></label><button className="button button--primary" onClick={() => openJob()}><Plus size={18} /><span>Add application</span></button></div></header>
      <div className="page-wrap"><Suspense fallback={<LoadingState />}>{path === '/pipeline' ? <Pipeline onOpenJob={openJob} /> : path === '/applications' ? <Applications onOpenJob={openJob} query={globalQuery} onQueryChange={setGlobalQuery} /> : <Dashboard onOpenJob={openJob} />}</Suspense></div>
    </main>
    {modalOpen && <JobModal job={editingJob} onClose={() => setModalOpen(false)} />}
  </div>
}