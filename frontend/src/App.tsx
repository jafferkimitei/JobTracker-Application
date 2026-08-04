import { lazy, Suspense, useEffect, useState } from 'react'
import { BarChart3, BriefcaseBusiness, Command, KanbanSquare, Menu, Plus, Search, Sparkles, X } from 'lucide-react'
import { JobModal } from './components/JobModal'
import { LoadingState } from './components/States'
import type { Job } from './types'
import './App.css'

const Dashboard = lazy(() => import('./pages/Dashboard').then((module) => ({ default: module.Dashboard })))
const Pipeline = lazy(() => import('./pages/Pipeline').then((module) => ({ default: module.Pipeline })))
const Applications = lazy(() => import('./pages/Applications').then((module) => ({ default: module.Applications })))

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

export default function App() {
  const initialPath = ['/dashboard', '/pipeline', '/applications'].includes(window.location.pathname) ? window.location.pathname : '/dashboard'
  const [path, setPath] = useState(initialPath)
  const [menuOpen, setMenuOpen] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingJob, setEditingJob] = useState<Job | null>(null)
  const heading = titles[path] ?? titles['/dashboard']
  const openJob = (job?: Job) => { setEditingJob(job ?? null); setModalOpen(true) }
  const navigate = (nextPath: string) => { window.history.pushState({}, '', nextPath); setPath(nextPath); setMenuOpen(false) }
  useEffect(() => { const onPopState = () => setPath(window.location.pathname); window.addEventListener('popstate', onPopState); return () => window.removeEventListener('popstate', onPopState) }, [])

  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? 'sidebar--open' : ''}`}>
      <div className="brand"><div className="brand__mark"><Command size={19} /></div><div><strong>Orbit</strong><span>Job command center</span></div></div>
      <button className="sidebar__close icon-button" onClick={() => setMenuOpen(false)} aria-label="Close navigation"><X /></button>
      <nav className="nav"><span className="nav__label">Workspace</span>{navigation.map(({ to, label, icon: Icon }) => <button key={to} onClick={() => navigate(to)} className={`nav__item ${path === to ? 'nav__item--active' : ''}`}><Icon size={18} /><span>{label}</span></button>)}</nav>
      <div className="sidebar__insight"><span className="insight__icon"><Sparkles size={16} /></span><strong>Stay in motion</strong><p>Small, consistent follow-ups create remarkable outcomes.</p><div className="insight__progress"><span /></div><small>Weekly momentum · 72%</small></div>
      <div className="profile"><div className="avatar">JK</div><div><strong>Jaffer Kimitei</strong><span>Career workspace</span></div><button className="profile__menu" aria-label="Profile menu">•••</button></div>
    </aside>
    {menuOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
    <main className="main"><header className="topbar"><button className="menu-button icon-button" onClick={() => setMenuOpen(true)} aria-label="Open navigation"><Menu /></button><div className="topbar__title"><span>{heading.eyebrow}</span><h1>{heading.title}</h1></div><div className="topbar__actions"><button onClick={() => navigate('/applications')} className="search-button"><Search size={18} /><span>Search</span><kbd>⌘ K</kbd></button><button className="button button--primary" onClick={() => openJob()}><Plus size={18} /><span>Add application</span></button></div></header>
      <div className="page-wrap"><Suspense fallback={<LoadingState />}>{path === '/pipeline' ? <Pipeline onOpenJob={openJob} /> : path === '/applications' ? <Applications onOpenJob={openJob} /> : <Dashboard onOpenJob={openJob} />}</Suspense></div>
    </main>
    {modalOpen && <JobModal job={editingJob} onClose={() => setModalOpen(false)} />}
  </div>
}