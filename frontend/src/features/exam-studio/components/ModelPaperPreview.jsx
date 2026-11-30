import {
  ArrowLeft,
  BookmarkCheck,
  BookmarkPlus,
  Calendar,
  Clock,
  Download,
  FileText,
  Play,
  RefreshCw,
} from 'lucide-react'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Card, { CardContent } from '@/components/ui/Card'

export default function ModelPaperPreview({
  paper,
  isSaved = false,
  onSavePaper,
  onDownloadPdf,
  onAttemptOnline,
  onGenerateAnother,
  onBackToConfig,
}) {
  if (!paper) return null

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <Button type="button" variant="ghost" size="sm" onClick={onBackToConfig}>
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Configuration</span>
          </Button>
          <Badge variant="warning" dot>
            Demo Model Paper
          </Badge>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            type="button"
            variant={isSaved ? 'secondary' : 'outline'}
            size="sm"
            onClick={onSavePaper}
          >
            {isSaved ? (
              <BookmarkCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            ) : (
              <BookmarkPlus className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{isSaved ? 'Saved' : 'Save Paper'}</span>
          </Button>

          <Button type="button" variant="outline" size="sm" onClick={onDownloadPdf}>
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download PDF</span>
          </Button>

          <Button type="button" variant="secondary" size="sm" onClick={onGenerateAnother}>
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Generate Another Paper</span>
          </Button>

          <Button type="button" variant="primary" size="sm" onClick={() => onAttemptOnline(paper)}>
            <Play className="w-4 h-4" aria-hidden="true" />
            <span>Attempt Online</span>
          </Button>
        </div>
      </div>

      {/* University Examination Paper Sheet */}
      <Card variant="elevated" className="max-w-4xl mx-auto">
        <CardContent className="p-6 sm:p-10 space-y-8">
          {/* Formal Exam Header */}
          <div className="border-b-2 border-[var(--color-text)]/20 pb-6 space-y-4">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[var(--color-text-muted)]">
                  FocusFlow Academic Examination Sheet
                </p>
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[var(--color-text)]">
                  {paper.subject}
                </h2>
                <p className="text-sm sm:text-base font-semibold text-[var(--color-text-secondary)]">
                  {paper.title}
                </p>
              </div>
              <Badge variant="warning" dot>
                Demo Model Paper
              </Badge>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
              <div className="rounded-lg border border-[var(--card-border-subtle)] bg-[var(--card-bg-subtle)] px-3 py-2">
                <span className="text-[var(--color-text-muted)] block">Full Marks</span>
                <span className="text-sm font-bold font-tabular text-[var(--color-text)]">
                  {paper.totalMarks} Marks
                </span>
              </div>
              <div className="rounded-lg border border-[var(--card-border-subtle)] bg-[var(--card-bg-subtle)] px-3 py-2">
                <span className="text-[var(--color-text-muted)] flex items-center gap-1">
                  <Clock className="w-3 h-3" aria-hidden="true" />
                  Duration
                </span>
                <span className="text-sm font-bold font-tabular text-[var(--color-text)]">
                  {paper.durationMinutes} Minutes
                </span>
              </div>
              <div className="rounded-lg border border-[var(--card-border-subtle)] bg-[var(--card-bg-subtle)] px-3 py-2">
                <span className="text-[var(--color-text-muted)] flex items-center gap-1">
                  <FileText className="w-3 h-3" aria-hidden="true" />
                  Questions
                </span>
                <span className="text-sm font-bold font-tabular text-[var(--color-text)]">
                  {paper.questionCount} Questions
                </span>
              </div>
              <div className="rounded-lg border border-[var(--card-border-subtle)] bg-[var(--card-bg-subtle)] px-3 py-2">
                <span className="text-[var(--color-text-muted)] flex items-center gap-1">
                  <Calendar className="w-3 h-3" aria-hidden="true" />
                  Generated Date
                </span>
                <span className="text-sm font-bold font-tabular text-[var(--color-text)]">
                  {paper.generatedDate}
                </span>
              </div>
            </div>
          </div>

          {/* General Instructions */}
          <div className="rounded-xl border border-[var(--card-border-subtle)] bg-[var(--card-bg-subtle)]/50 p-4 space-y-2">
            <h3 className="text-xs font-bold text-[var(--color-text)]">General Instructions</h3>
            <ol className="list-decimal pl-5 space-y-1 text-xs text-[var(--color-text-secondary)]">
              {(paper.instructions || []).map((inst, idx) => (
                <li key={idx}>{inst}</li>
              ))}
            </ol>
          </div>

          {/* Exam Sections & Numbered Questions */}
          <div className="space-y-8">
            {(paper.sections || []).map((section) => {
              const sectionMarks = (section.questions || []).reduce(
                (sum, q) => sum + (Number(q.marks) || 0),
                0,
              )
              return (
                <section key={section.id} className="space-y-4">
                  <div className="border-b border-[var(--card-border)] pb-2 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <div>
                      <h3 className="text-base font-bold text-[var(--color-text)]">
                        {section.title}
                      </h3>
                      {section.instructions && (
                        <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                          {section.instructions}
                        </p>
                      )}
                    </div>
                    <span className="text-xs font-bold font-tabular text-[var(--color-text-secondary)] shrink-0">
                      [{sectionMarks} Marks]
                    </span>
                  </div>

                  <ol className="space-y-4">
                    {(section.questions || []).map((q) => (
                      <li
                        key={q.id}
                        className="flex items-start justify-between gap-4 text-sm leading-relaxed"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span className="font-bold font-tabular text-[var(--color-text)] shrink-0">
                            Q{q.number}.
                          </span>
                          <div className="space-y-1.5 min-w-0">
                            <p className="text-[var(--color-text)]">{q.text}</p>
                            {q.topic && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-[var(--tag-bg)] border border-[var(--tag-border)] text-[var(--tag-text-secondary)]">
                                Topic: {q.topic}
                              </span>
                            )}
                          </div>
                        </div>

                        <span className="text-xs font-bold font-tabular text-[var(--color-text)] whitespace-nowrap shrink-0 pt-0.5">
                          [{q.marks} {q.marks === 1 ? 'Mark' : 'Marks'}]
                        </span>
                      </li>
                    ))}
                  </ol>
                </section>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
