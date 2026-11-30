import { useState } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  HelpCircle,
  Info,
  Lightbulb,
  Play,
  Sparkles,
  Target,
} from 'lucide-react'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import Progress from '@/components/ui/Progress'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/Tooltip'
import { cn } from '@/lib/utils'

function ConfidenceBadge({ level, reason }) {
  const variant =
    level === 'High' ? 'success' : level === 'Medium' ? 'warning' : 'error'
  return (
    <Tooltip>
      <TooltipTrigger className="inline-flex items-center gap-1">
        <Badge variant={variant} dot>
          <span>{level} confidence</span>
          <HelpCircle className="w-3 h-3 text-[var(--color-text-muted)]" aria-hidden="true" />
        </Badge>
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-xs whitespace-normal">
        {reason || 'Mock confidence estimate reflecting answer completeness against the demo rubric.'}
      </TooltipContent>
    </Tooltip>
  )
}

export default function ExamResultsView({
  evaluation,
  onRetakeExam,
  onBackToDashboard,
  onGenerateAnother,
}) {
  const [selectedReviewIdx, setSelectedReviewIdx] = useState(0)

  if (!evaluation) return null

  const reviews = evaluation.questionReviews || []
  const activeReview = reviews[selectedReviewIdx] || reviews[0]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-text)]">
              Examination Evaluation
            </h2>
            <Badge variant="warning" dot>
              {evaluation.badgeLabel || 'Demo AI Evaluation'}
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-[var(--color-text-secondary)]">
            {evaluation.subject} · {evaluation.paperTitle}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button type="button" variant="ghost" size="sm" onClick={onBackToDashboard}>
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Studio Overview</span>
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={onGenerateAnother}>
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Generate Another Paper</span>
          </Button>
          <Button type="button" variant="primary" size="sm" onClick={onRetakeExam}>
            <Play className="w-4 h-4" aria-hidden="true" />
            <span>Attempt Again</span>
          </Button>
        </div>
      </div>

      {/* Prototype Disclaimer */}
      <div
        role="note"
        className="rounded-xl border border-[var(--color-info-border)] bg-[var(--color-info-light)] p-4 flex items-start gap-3"
      >
        <Info className="w-4 h-4 text-[var(--color-info-text)] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs text-[var(--color-info-text)] leading-relaxed">
          {evaluation.disclaimer}
        </p>
      </div>

      {/* Overall Score & Performance Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card variant="default" className="lg:col-span-4">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[var(--color-brand)]" aria-hidden="true" />
              <CardTitle>Overall Score</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-extrabold font-tabular text-[var(--color-text)]">
                {evaluation.marksObtained}
              </span>
              <span className="text-lg font-semibold font-tabular text-[var(--color-text-muted)]">
                / {evaluation.totalMarks}
              </span>
            </div>

            <Progress value={evaluation.percentage} max={100} size="default" color="var(--color-brand)" />

            <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
              <div className="rounded-lg border border-[var(--card-border-subtle)] bg-[var(--card-bg-subtle)] p-2.5">
                <span className="text-[var(--color-text-muted)] block">Percentage</span>
                <span className="text-sm font-bold font-tabular text-[var(--color-text)]">
                  {evaluation.percentage}%
                </span>
              </div>
              <div className="rounded-lg border border-[var(--card-border-subtle)] bg-[var(--card-bg-subtle)] p-2.5">
                <span className="text-[var(--color-text-muted)] flex items-center gap-1">
                  <Clock className="w-3 h-3" aria-hidden="true" />
                  Time Taken
                </span>
                <span className="text-sm font-bold font-tabular text-[var(--color-text)]">
                  {evaluation.timeTakenLabel}
                </span>
              </div>
            </div>

            <div className="pt-1">
              <Badge variant="brand" dot>
                {evaluation.gradeCategory}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card variant="default" className="lg:col-span-8">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <CardTitle>Performance Summary</CardTitle>
            </div>
            <CardDescription>
              Topic readiness and revision priorities from this demonstration attempt.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] leading-relaxed">
              {evaluation.summary?.overallPerformance}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-[var(--card-border-subtle)]">
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 block">
                  Strong Areas
                </span>
                <ul className="space-y-1 text-xs text-[var(--color-text-secondary)]">
                  {(evaluation.summary?.strongAreas || []).map((a) => (
                    <li key={a} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[var(--color-focus-amber)] block">
                  Weak Areas
                </span>
                <ul className="space-y-1 text-xs text-[var(--color-text-secondary)]">
                  {(evaluation.summary?.weakAreas || []).map((a) => (
                    <li key={a} className="flex items-start gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-[var(--color-focus-amber)] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[var(--color-brand)] block">
                  Topics Requiring Revision
                </span>
                <ul className="space-y-1 text-xs text-[var(--color-text-secondary)] list-disc pl-4">
                  {(evaluation.summary?.revisionTopics || []).map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI Examiner Feedback Cards */}
      <section aria-label="AI Examiner Feedback" className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card variant="default">
          <CardHeader>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <CardTitle>What you did well</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-xs text-[var(--color-text-secondary)] list-disc pl-4 leading-relaxed">
              {(evaluation.examinerFeedback?.didWell || []).map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card variant="default">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[var(--color-focus-amber)]" aria-hidden="true" />
              <CardTitle>Missing concepts</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-xs text-[var(--color-text-secondary)] list-disc pl-4 leading-relaxed">
              {(evaluation.examinerFeedback?.missingConcepts || []).map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card variant="default">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-[var(--color-brand)]" aria-hidden="true" />
              <CardTitle>How to improve</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-xs text-[var(--color-text-secondary)] list-disc pl-4 leading-relaxed">
              {(evaluation.examinerFeedback?.howToImprove || []).map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </section>

      {/* Per-Question Review & Criterion-Wise Rubric */}
      {activeReview && (
        <Card variant="default">
          <CardHeader
            action={
              <div className="flex items-center gap-2 flex-wrap">
                <ConfidenceBadge level={activeReview.confidence} reason={activeReview.confidenceReason} />
                <Badge variant="default">
                  <span className="font-tabular font-bold">
                    {activeReview.marksAwarded} / {activeReview.maxMarks} marks
                  </span>
                </Badge>
              </div>
            }
          >
            <CardTitle>Per-Question Criterion Review</CardTitle>
            <CardDescription>
              Inspect submitted answers, criterion-wise rubric scoring, and suggested structure.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {/* Question Selector Strip */}
            <div className="flex items-center gap-2 flex-wrap">
              {reviews.map((rev, idx) => {
                const isSelected = idx === selectedReviewIdx
                return (
                  <button
                    key={rev.questionId}
                    type="button"
                    onClick={() => setSelectedReviewIdx(idx)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg border text-xs font-semibold font-tabular transition-colors cursor-pointer',
                      isSelected
                        ? 'border-[var(--color-brand)] bg-[var(--color-brand)] text-white'
                        : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)]',
                    )}
                  >
                    Q{rev.questionNumber} ({rev.marksAwarded}/{rev.maxMarks})
                  </button>
                )
              })}
            </div>

            {/* Selected Question Details */}
            <div className="space-y-4 pt-2 border-t border-[var(--card-border-subtle)]">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
                  <span className="font-semibold text-[var(--color-brand)]">{activeReview.section}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeReview.topic}</span>
                </div>
                <p className="text-sm font-semibold text-[var(--color-text)]">
                  Q{activeReview.questionNumber}. {activeReview.questionText}
                </p>
              </div>

              {/* Submitted Answer */}
              <div className="rounded-lg border border-[var(--card-border-subtle)] bg-[var(--card-bg-subtle)] p-4 space-y-1.5">
                <span className="text-xs font-bold text-[var(--color-text)] block">
                  Your Submitted Answer
                </span>
                <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] whitespace-pre-wrap leading-relaxed">
                  {activeReview.submittedAnswer}
                </p>
              </div>

              {/* Criterion-wise Evaluation Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--card-border)] text-[var(--color-text-muted)]">
                      <th className="py-2 pr-4 font-semibold">Criterion</th>
                      <th className="py-2 pr-4 font-semibold text-right">Maximum</th>
                      <th className="py-2 pr-4 font-semibold text-right">Awarded</th>
                      <th className="py-2 font-semibold">Feedback</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--card-border-subtle)]">
                    {(activeReview.criteria || []).map((row) => (
                      <tr key={row.criterion}>
                        <td className="py-2.5 pr-4 font-semibold text-[var(--color-text)]">
                          {row.criterion}
                        </td>
                        <td className="py-2.5 pr-4 text-right font-tabular text-[var(--color-text-secondary)]">
                          {row.maxMarks}
                        </td>
                        <td className="py-2.5 pr-4 text-right font-bold font-tabular text-[var(--color-brand)]">
                          {row.awardedMarks}
                        </td>
                        <td className="py-2.5 text-[var(--color-text-secondary)]">{row.feedback}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Examiner Note, Suggested Structure, Missing Concepts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[var(--card-border-subtle)] text-xs">
                <div className="space-y-2">
                  <div>
                    <span className="font-bold text-[var(--color-text)] block">Examiner Feedback</span>
                    <p className="text-[var(--color-text-secondary)] mt-0.5 leading-relaxed">
                      {activeReview.feedback}
                    </p>
                  </div>
                  <div>
                    <span className="font-bold text-[var(--color-text)] block">
                      Suggested Answer Structure
                    </span>
                    <p className="text-[var(--color-text-secondary)] mt-0.5 leading-relaxed">
                      {activeReview.suggestedStructure}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="font-bold text-[var(--color-text)] block">Missing Concepts</span>
                  <ul className="list-disc pl-4 space-y-1 text-[var(--color-text-secondary)]">
                    {(activeReview.missingConcepts || []).map((mc, i) => (
                      <li key={i}>{mc}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
