import { AlertTriangle, LoaderCircle, RefreshCw } from 'lucide-react'

export function LoadingState({ label = 'Loading your workspace' }: { label?: string }) {
  return <div className="state-card"><LoaderCircle className="spin" /><strong>{label}</strong><span>Bringing the latest details into focus.</span></div>
}
export function ErrorState({ error, retry }: { error: Error; retry?: () => void }) {
  return <div className="state-card state-card--error"><AlertTriangle /><strong>We hit some turbulence</strong><span>{error.message}</span>{retry && <button className="button button--secondary" onClick={retry}><RefreshCw size={16} />Try again</button>}</div>
}