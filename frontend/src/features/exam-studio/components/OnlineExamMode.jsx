import { useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eraser,
  Pause,
  Play,
  Save,
  Send,
} from 'lucide-react'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Dialog from '@/components/ui/Dialog'
import Progress from '@/components/ui/Progress'
import Textarea from '@/components/ui/Textarea'
import { toast } from 'sonner'
import { countWords, formatCountdownTime } from '../utils/examStudioUtils'
import { cn } from '@/lib/utils'

export default function OnlineExamMode({
  paper,
  questions = [],
  examStarted,
  onStartExam,
  examPaused,
  onTogglePause,
  remainingSeconds,
  currentQuestionIndex,
  onSelectQuestion,
  answers = {},
  markedForReview = {},
  onUpdateAnswer,
  onClearAnswer,
  onToggleMarkForReview,
  onSubmitExam,
  onExitExam,
}) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [lastSavedStamp, setLastSavedStamp] = useState('')

  const currentQuestion = questions[currentQuestionIndex] || questions[0]
  const totalQuestions = questions.length

  const answeredCount = questions.filter((q) => (answers[q.id] || '').trim().length > 0).length
  const reviewCount = questions.filter((q) => Boolean(markedForReview[q.id])).length
  const unansweredCount = Math.max(0, totalQuestions - answeredCount)

  const currentAnswer = currentQuestion ? answers[currentQuestion.id] || '' : ''
  const wordCount = countWords(currentAnswer)
  const charCount = currentAnswer.length
  const isMarked = currentQuestion ? Boolean(markedForReview[currentQuestion.id]) : false

  const isLowTimeWarning = remainingSeconds <= 15 * 60 && remainingSeconds > 5 * 60
  const isCriticalTimeWarning = remainingSeconds <= 5 * 60

  const handleSaveLocalAnswer = () => {
    setLastSavedStamp(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
    toast.success(`Question ${currentQuestion?.number || currentQuestionIndex + 1} saved locally.`)
  }

  const renderPaletteGrid = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-5 gap-2">
        {questions.map((q, idx) => {
          const isCurrent = idx === currentQuestionIndex
          const hasAnswer = (answers[q.id] || '').trim().length > 0
          const isFlagged = Boolean(markedForReview[q.id])

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => {
                onSelectQuestion(idx)
                setMobileNavOpen(false)
              }}
              aria-label={`Question ${q.number}${hasAnswer ? ', answered' : ', not answered'}${isFlagged ? ', marked for review' : ''}`}
              className={cn(
                'h-9 rounded-lg border text-xs font-bold font-tabular transition-colors cursor-pointer flex items-center justify-center relative',
                isCurrent
                  ? 'border-[var(--color-brand)] bg-[var(--color-brand)] text-white ring-2 ring-[var(--color-brand)]/30'
                  : isFlagged
                  ? 'border-amber-400 bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-700'
                  : hasAnswer
                  ? 'border-emerald-500/60 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-700'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)]',
              )}
            >
              <span>{q.number || idx + 1}</span>
              {isFlagged && !isCurrent && (
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-500" aria-hidden="true" />
              )}
            </button>
          )
        })}
      </div>

      {/* Accessible Legend */}
      <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[var(--card-border-subtle)] text-[11px] text-[var(--color-text-secondary)]">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-[var(--color-brand)] shrink-0" />
          <span>Current</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded border border-emerald-500 bg-emerald-100 dark:bg-emerald-950 shrink-0" />
          <span>Answered ({answeredCount})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded border border-[var(--color-border)] bg-[var(--color-surface)] shrink-0" />
          <span>Not answered ({unansweredCount})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded border border-amber-400 bg-amber-100 dark:bg-amber-950 shrink-0" />
          <span>For review ({reviewCount})</span>
        </div>
      </div>
    </div>
  )

  if (!paper || totalQuestions === 0) return null

  return (
    <div className="space-y-4">
      {/* Sticky Exam Header (timer always visible on mobile and desktop) */}
      <div className="sticky top-14 md:top-16 z-20 rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)]/95 backdrop-blur-md p-3 sm:p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="brand" dot>
                Online Exam Mode (Demo)
              </Badge>
              <span className="text-xs font-medium text-[var(--color-text-muted)] truncate">
                {paper.subject}
              </span>
            </div>
            <h2 className="text-sm sm:text-base font-bold text-[var(--color-text)] truncate">
              {paper.title}
            </h2>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 flex-wrap">
            {/* Timer Pill */}
            <div
              className={cn(
                'inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-extrabold font-tabular',
                isCriticalTimeWarning && examStarted
                  ? 'border-[var(--color-error-border)] bg-[var(--color-error-light)] text-[var(--color-error-text)]'
                  : isLowTimeWarning && examStarted
                  ? 'border-[var(--color-warning-border)] bg-[var(--color-warning-light)] text-[var(--color-warning-text)]'
                  : 'border-[var(--color-border)] bg-[var(--color-bg-subtle)] text-[var(--color-text)]',
              )}
              aria-live="polite"
            >
              <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{formatCountdownTime(remainingSeconds)}</span>
            </div>

            {!examStarted ? (
              <Button type="button" variant="primary" size="sm" onClick={onStartExam}>
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Start Examination</span>
              </Button>
            ) : (
              paper.allowPause && (
                <Button type="button" variant="secondary" size="sm" onClick={onTogglePause}>
                  {examPaused ? (
                    <>
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Resume</span>
                    </>
                  ) : (
                    <>
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  )}
                </Button>
              )
            )}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onExitExam}
            >
              Exit
            </Button>
          </div>
        </div>

        {/* Progress strip */}
        <div className="mt-3 pt-2.5 border-t border-[var(--card-border-subtle)] flex items-center gap-3">
          <span className="text-xs font-medium text-[var(--color-text-secondary)] shrink-0 font-tabular">
            Progress: {answeredCount} / {totalQuestions} answered
          </span>
          <Progress value={answeredCount} max={totalQuestions} size="sm" color="var(--color-brand)" />
        </div>

        {/* Mobile Collapsible Question Navigator */}
        <div className="mt-3 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileNavOpen((o) => !o)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-subtle)] text-xs font-semibold text-[var(--color-text)] cursor-pointer"
          >
            <span>Question Navigation ({currentQuestionIndex + 1} of {totalQuestions})</span>
            {mobileNavOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {mobileNavOpen && <div className="mt-3">{renderPaletteGrid()}</div>}
        </div>
      </div>

      {/* Main Split Workspace: Question + Answer Editor | Side Navigation Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Main Question & Answer Editor */}
        <div className="lg:col-span-8 space-y-4">
          {!examStarted && (
            <div className="rounded-xl border border-[var(--color-info-border)] bg-[var(--color-info-light)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-[var(--color-info-text)]">
                <p className="font-bold">Ready to begin your timed demo examination</p>
                <p className="mt-0.5">
                  The countdown timer starts only when you click <strong>Start Examination</strong>. You can preview the questions and prepare before starting.
                </p>
              </div>
              <Button type="button" variant="primary" size="sm" onClick={onStartExam} className="shrink-0">
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Start Examination</span>
              </Button>
            </div>
          )}

          {examStarted && examPaused && (
            <div className="rounded-xl border border-[var(--color-warning-border)] bg-[var(--color-warning-light)] p-4 flex items-center justify-between gap-3 text-xs text-[var(--color-warning-text)]">
              <span className="font-semibold">Examination timer is currently paused.</span>
              <Button type="button" variant="secondary" size="sm" onClick={onTogglePause}>
                Resume Timer
              </Button>
            </div>
          )}

          <Card variant="default">
            <CardHeader
              action={
                <div className="flex items-center gap-2">
                  <Badge variant="default">
                    <span className="font-tabular">{currentQuestion.marks} Marks</span>
                  </Badge>
                  {currentQuestion.suggestedMinutes && (
                    <Badge variant="outline">
                      ~{currentQuestion.suggestedMinutes} min
                    </Badge>
                  )}
                </div>
              }
            >
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold text-[var(--color-brand)]">
                  {currentQuestion.sectionTitle || currentQuestion.section}
                </span>
                {currentQuestion.topic && (
                  <>
                    <span className="text-[var(--color-text-muted)]" aria-hidden="true">·</span>
                    <span className="text-xs text-[var(--color-text-muted)]">{currentQuestion.topic}</span>
                  </>
                )}
              </div>
              <CardTitle className="mt-1">
                Question {currentQuestion.number} of {totalQuestions}
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-5">
              {/* Question Prompt */}
              <p className="text-sm sm:text-base text-[var(--color-text)] leading-relaxed font-medium">
                {currentQuestion.text}
              </p>

              {/* Answer Editor */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label
                    htmlFor={`answer-editor-${currentQuestion.id}`}
                    className="text-xs font-bold text-[var(--color-text)]"
                  >
                    Your Descriptive Answer
                  </label>
                  <div className="flex items-center gap-3 text-xs font-tabular text-[var(--color-text-muted)]">
                    <span>{wordCount} {wordCount === 1 ? 'word' : 'words'}</span>
                    <span>{charCount} chars</span>
                    {lastSavedStamp && (
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                        Saved {lastSavedStamp}
                      </span>
                    )}
                  </div>
                </div>

                <Textarea
                  id={`answer-editor-${currentQuestion.id}`}
                  rows={currentQuestion.marks >= 8 ? 12 : 8}
                  value={currentAnswer}
                  onChange={(e) => onUpdateAnswer(currentQuestion.id, e.target.value)}
                  placeholder="Write your structured answer here (definitions, key steps, examples, or complexity notes)..."
                  className="font-sans leading-relaxed text-sm min-h-[220px]"
                />

                <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Button type="button" variant="secondary" size="sm" onClick={handleSaveLocalAnswer}>
                      <Save className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Save Answer</span>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={!currentAnswer}
                      onClick={() => onClearAnswer(currentQuestion.id)}
                    >
                      <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Clear Answer</span>
                    </Button>
                  </div>

                  <Button
                    type="button"
                    variant={isMarked ? 'secondary' : 'outline'}
                    size="sm"
                    onClick={() => onToggleMarkForReview(currentQuestion.id)}
                    className={
                      isMarked
                        ? 'border-amber-400 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                        : ''
                    }
                  >
                    <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isMarked ? 'Marked for Review' : 'Mark for Review'}</span>
                  </Button>
                </div>
              </div>

              {/* Navigation Controls */}
              <div className="pt-4 border-t border-[var(--card-border-subtle)] flex items-center justify-between gap-3 flex-wrap">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={currentQuestionIndex === 0}
                  onClick={() => onSelectQuestion(Math.max(0, currentQuestionIndex - 1))}
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Previous Question</span>
                </Button>

                <div className="flex items-center gap-2">
                  {currentQuestionIndex < totalQuestions - 1 ? (
                    <Button
                      type="button"
                      variant="primary"
                      onClick={() =>
                        onSelectQuestion(Math.min(totalQuestions - 1, currentQuestionIndex + 1))
                      }
                    >
                      <span>Next Question</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="primary"
                      onClick={() => setConfirmOpen(true)}
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>Submit Examination</span>
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Desktop Side Panel: Timer Summary, Navigation Grid & Submit */}
        <aside className="hidden lg:block lg:col-span-4 space-y-4 sticky top-40">
          <Card variant="default">
            <CardHeader>
              <CardTitle>Question Navigator</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {renderPaletteGrid()}

              <div className="pt-3 border-t border-[var(--card-border-subtle)] space-y-2">
                <Button
                  type="button"
                  variant="primary"
                  className="w-full"
                  onClick={() => setConfirmOpen(true)}
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Submit Examination</span>
                </Button>
                <p className="text-[11px] text-center text-[var(--color-text-muted)]">
                  Submission generates a local Demo AI Evaluation report.
                </p>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>

      {/* Mobile Bottom Submit Button */}
      <div className="lg:hidden">
        <Button
          type="button"
          variant="primary"
          size="lg"
          className="w-full"
          onClick={() => setConfirmOpen(true)}
        >
          <Send className="w-4 h-4" aria-hidden="true" />
          <span>Submit Examination</span>
        </Button>
      </div>

      {/* Submission Confirmation Dialog */}
      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirm Examination Submission"
        description="Review your attempt summary before submitting for Demo AI Evaluation."
        size="sm"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-[var(--card-border-subtle)] bg-[var(--card-bg-subtle)] p-3">
              <span className="text-[var(--color-text-muted)] block">Total Questions</span>
              <span className="text-lg font-bold font-tabular text-[var(--color-text)]">
                {totalQuestions}
              </span>
            </div>
            <div className="rounded-lg border border-[var(--color-success-border)] bg-[var(--color-success-light)] p-3">
              <span className="text-[var(--color-success-text)] block">Answered</span>
              <span className="text-lg font-bold font-tabular text-[var(--color-success-text)]">
                {answeredCount}
              </span>
            </div>
            <div className="rounded-lg border border-[var(--card-border-subtle)] bg-[var(--card-bg-subtle)] p-3">
              <span className="text-[var(--color-text-muted)] block">Unanswered</span>
              <span className="text-lg font-bold font-tabular text-[var(--color-text)]">
                {unansweredCount}
              </span>
            </div>
            <div className="rounded-lg border border-[var(--color-warning-border)] bg-[var(--color-warning-light)] p-3">
              <span className="text-[var(--color-warning-text)] block">Marked for Review</span>
              <span className="text-lg font-bold font-tabular text-[var(--color-warning-text)]">
                {reviewCount}
              </span>
            </div>
          </div>

          {unansweredCount > 0 && (
            <div className="flex items-start gap-2 text-xs text-[var(--color-warning-text)] bg-[var(--color-warning-light)] border border-[var(--color-warning-border)] rounded-lg p-3">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                You still have {unansweredCount} unanswered question{unansweredCount === 1 ? '' : 's'}. You can cancel to continue writing or submit now.
              </span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setConfirmOpen(false)}>
              Continue Exam
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={() => {
                setConfirmOpen(false)
                onSubmitExam()
              }}
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Confirm Submission</span>
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
