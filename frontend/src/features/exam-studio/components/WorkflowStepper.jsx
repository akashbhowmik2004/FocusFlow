import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

const WORKFLOW_STEPS = [
  { id: 'upload', number: 1, label: 'Upload Previous Papers' },
  { id: 'analysis', number: 2, label: 'Paper Analysis' },
  { id: 'configure', number: 3, label: 'Configure Paper' },
  { id: 'preview', number: 4, label: 'Model Paper Preview' },
]

export default function WorkflowStepper({
  currentStep,
  canNavigateToStep,
  onSelectStep,
}) {
  const currentIdx = WORKFLOW_STEPS.findIndex((s) => s.id === currentStep)

  return (
    <nav
      aria-label="Model paper creation progress"
      className="rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] p-3 sm:p-4"
    >
      <ol className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {WORKFLOW_STEPS.map((step, idx) => {
          const isCurrent = step.id === currentStep
          const isCompleted = currentIdx > idx
          const isClickable = canNavigateToStep ? canNavigateToStep(step.id) : isCompleted

          return (
            <li key={step.id}>
              <button
                type="button"
                disabled={!isClickable && !isCurrent}
                onClick={() => isClickable && onSelectStep?.(step.id)}
                className={cn(
                  'w-full flex items-center gap-2.5 p-2 rounded-lg text-left transition-colors',
                  isCurrent
                    ? 'bg-[var(--color-emerald-tint)] border border-blue-200 dark:border-blue-800/60'
                    : isCompleted
                    ? 'hover:bg-[var(--color-bg-subtle)] cursor-pointer'
                    : 'opacity-65 cursor-default',
                )}
              >
                <span
                  className={cn(
                    'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold font-tabular shrink-0 border',
                    isCompleted
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : isCurrent
                      ? 'bg-[var(--color-brand)] border-[var(--color-brand)] text-white'
                      : 'bg-[var(--color-bg-subtle)] border-[var(--color-border)] text-[var(--color-text-muted)]',
                  )}
                >
                  {isCompleted ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : step.number}
                </span>
                <div className="min-w-0">
                  <span className="block text-[11px] font-medium text-[var(--color-text-muted)]">
                    Step {step.number}
                  </span>
                  <span
                    className={cn(
                      'block text-xs font-semibold truncate',
                      isCurrent ? 'text-[var(--color-brand-text)]' : 'text-[var(--color-text)]',
                    )}
                  >
                    {step.label}
                  </span>
                </div>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
