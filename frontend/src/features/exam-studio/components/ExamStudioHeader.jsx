import {
  Archive,
  ChevronRight,
  FilePlus2,
  GraduationCap,
  LayoutGrid,
} from 'lucide-react'
import Button from '@/components/ui/Button'
import { cn } from '@/lib/utils'

const NAV_TABS = [
  { id: 'dashboard', label: 'Overview', icon: LayoutGrid },
  { id: 'upload', label: 'Create Paper', icon: FilePlus2 },
  { id: 'saved', label: 'Saved Papers', icon: Archive },
]

export default function ExamStudioHeader({
  activeView,
  savedCount = 0,
  onNavigateView,
  onCreateModelPaper,
}) {
  const isCreationFlow = ['upload', 'analysis', 'configure', 'preview'].includes(activeView)

  return (
    <header className="flex flex-col gap-4 pb-2">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-[var(--color-text-muted)] font-medium"
          >
            <span>Workspace</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Learning Hub</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="text-[var(--color-text)] font-semibold">AI Exam Studio</span>
          </nav>

          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="w-9 h-9 rounded-lg bg-[var(--color-emerald-tint)] border border-blue-200/70 dark:border-blue-800/60 flex items-center justify-center text-[var(--color-brand)] shrink-0">
              <GraduationCap className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--color-text)]">
                AI Exam Studio
              </h1>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] max-w-2xl">
            Turn previous-year question papers into personalized exam practice.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap shrink-0">
          <Button
            type="button"
            variant="secondary"
            size="default"
            onClick={() => onNavigateView('saved')}
          >
            <Archive className="w-4 h-4" aria-hidden="true" />
            <span>Saved Papers ({savedCount})</span>
          </Button>
          <Button
            type="button"
            variant="primary"
            size="default"
            onClick={onCreateModelPaper}
          >
            <FilePlus2 className="w-4 h-4" aria-hidden="true" />
            <span>Create Model Paper</span>
          </Button>
        </div>
      </div>

      {/* Studio Sub-navigation Tabs */}
      {activeView !== 'exam' && (
        <div
          role="tablist"
          aria-label="AI Exam Studio sections"
          className="flex items-center gap-1 p-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] w-fit max-w-full overflow-x-auto"
        >
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon
            const isActive =
              tab.id === 'upload'
                ? isCreationFlow
                : activeView === tab.id

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onNavigateView(tab.id)}
                className={cn(
                  'inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer',
                  isActive
                    ? 'bg-[var(--color-brand)] text-white shadow-2xs'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text)]',
                )}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>
      )}
    </header>
  )
}
