import {
  AlertTriangle,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Clock,
  Download,
  Eye,
  FileCheck2,
  FileText,
  FileUp,
  MoreHorizontal,
  Play,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Card, {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  StatCard,
} from '@/components/ui/Card'
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownSeparator,
  DropdownTrigger,
} from '@/components/ui/Dropdown'
import Progress from '@/components/ui/Progress'
import {
  MAX_PAPER_FILE_SIZE_MB,
  MIN_RECOMMENDED_PAPERS,
  RECOMMENDED_PAPERS_RANGE,
} from '../data/examStudioMockData'

function StatusBadge({ status }) {
  const map = {
    Ready: { variant: 'info', dot: true },
    Attempted: { variant: 'success', dot: true },
    'In Progress': { variant: 'warning', dot: true },
  }
  const cfg = map[status] || { variant: 'default', dot: true }
  return (
    <Badge variant={cfg.variant} dot={cfg.dot}>
      {status}
    </Badge>
  )
}

function PerformanceTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null
  const score = payload[0]?.value ?? 0
  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 shadow-md text-xs">
      <p className="font-semibold text-[var(--color-text)]">{label}</p>
      <p className="text-[var(--color-brand)] font-bold font-tabular mt-0.5">{score}% score</p>
    </div>
  )
}

export default function ExamStudioDashboard({
  stats,
  recentPapers = [],
  insights,
  onStartNewAnalysis,
  onViewPaper,
  onAttemptOnline,
  onDownloadPdf,
  onReviewAttempt,
  onDeletePaper,
  onOpenSavedPapers,
}) {
  return (
    <div className="space-y-6">
      {/* KPI Statistics Row */}
      <section aria-label="Exam Studio Statistics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Previous Papers Uploaded"
          value={stats.previousPapersUploaded}
          unit="PDFs"
          icon={FileUp}
          colorVariant="indigo"
          subtext="Across active subjects (Demo)"
        />
        <StatCard
          label="Model Papers Generated"
          value={stats.modelPapersGenerated}
          unit="papers"
          icon={FileText}
          colorVariant="emerald"
          subtext="Saved in local workspace"
        />
        <StatCard
          label="Exams Attempted"
          value={stats.examsAttempted}
          unit="attempts"
          icon={FileCheck2}
          colorVariant="teal"
          subtext="Timed descriptive runs"
        />
        <StatCard
          label="Average Practice Score"
          value={`${stats.averagePracticeScore}%`}
          icon={Award}
          colorVariant="amber"
          trend={stats.averagePracticeScore >= 70 ? 'up' : 'neutral'}
          trendLabel={stats.averagePracticeScore >= 70 ? 'On target' : 'Building baseline'}
        />
      </section>

      {/* Section 1: Prominent Create New Model Paper Card */}
      <Card variant="default" accent="var(--color-brand)">
        <CardContent className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="brand" dot>
                Exam Pattern Workflow
              </Badge>
              <span className="text-xs text-[var(--color-text-muted)]">
                Frontend Prototype · Local Demo Data
              </span>
            </div>

            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[var(--color-text)] tracking-tight">
                Create New Model Paper
              </h2>
              <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] mt-1 leading-relaxed">
                Upload previous-year university or course exam PDFs to inspect question patterns, configure section weights, and practice under realistic exam conditions.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <div className="rounded-lg border border-[var(--card-border-subtle)] bg-[var(--card-bg-subtle)] px-3 py-2">
                <span className="block text-[11px] text-[var(--color-text-muted)]">Supported format</span>
                <span className="text-xs font-bold text-[var(--color-text)]">PDF (.pdf)</span>
              </div>
              <div className="rounded-lg border border-[var(--card-border-subtle)] bg-[var(--card-bg-subtle)] px-3 py-2">
                <span className="block text-[11px] text-[var(--color-text-muted)]">Minimum required</span>
                <span className="text-xs font-bold text-[var(--color-text)] font-tabular">
                  {MIN_RECOMMENDED_PAPERS} papers
                </span>
              </div>
              <div className="rounded-lg border border-[var(--card-border-subtle)] bg-[var(--card-bg-subtle)] px-3 py-2">
                <span className="block text-[11px] text-[var(--color-text-muted)]">Recommended</span>
                <span className="text-xs font-bold text-[var(--color-text)] font-tabular">
                  {RECOMMENDED_PAPERS_RANGE}
                </span>
              </div>
              <div className="rounded-lg border border-[var(--card-border-subtle)] bg-[var(--card-bg-subtle)] px-3 py-2">
                <span className="block text-[11px] text-[var(--color-text-muted)]">Max file size</span>
                <span className="text-xs font-bold text-[var(--color-text)] font-tabular">
                  {MAX_PAPER_FILE_SIZE_MB} MB / file
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
            <Button
              type="button"
              variant="primary"
              size="lg"
              onClick={onStartNewAnalysis}
              className="font-semibold"
            >
              <FileUp className="w-4 h-4" aria-hidden="true" />
              <span>Start New Analysis</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
            <span className="text-[11px] text-[var(--color-text-muted)] text-center lg:text-right">
              No files leave your browser in this phase
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Section 2: Recent Model Papers */}
      <Card variant="default">
        <CardHeader
          action={
            <Button type="button" variant="ghost" size="sm" onClick={onOpenSavedPapers}>
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Button>
          }
        >
          <CardTitle>Recent Model Papers</CardTitle>
          <CardDescription>
            Generated practice papers ready to preview, attempt in exam mode, or export.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-0">
          <div className="divide-y divide-[var(--card-border-subtle)]">
            {recentPapers.slice(0, 4).map((paper) => (
              <div
                key={paper.id}
                className="p-4 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[var(--color-bg-subtle)]/50 transition-colors"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <StatusBadge status={paper.status} />
                    <span className="text-xs font-medium text-[var(--color-text-secondary)] truncate">
                      {paper.subject}
                    </span>
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-[var(--color-text)] truncate">
                    {paper.title}
                  </h3>

                  <div className="flex items-center gap-3 flex-wrap text-xs text-[var(--color-text-muted)] font-tabular">
                    <span>Generated {paper.generatedDate}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[var(--color-text-secondary)]">
                      {paper.totalMarks} marks
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {paper.durationMinutes} min
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{paper.questionCount} questions</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap shrink-0">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => onViewPaper(paper)}
                  >
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>View</span>
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => onAttemptOnline(paper)}
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Attempt Online</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={onDownloadPdf}
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Download PDF</span>
                  </Button>

                  <Dropdown>
                    <DropdownTrigger
                      className="h-8 w-8 border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)]"
                      aria-label={`More actions for ${paper.title}`}
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </DropdownTrigger>
                    <DropdownContent align="right">
                      {paper.lastAttemptId && (
                        <DropdownItem onSelect={() => onReviewAttempt(paper)}>
                          <Sparkles className="w-3.5 h-3.5 text-[var(--color-brand)]" />
                          <span>Review Last Evaluation</span>
                        </DropdownItem>
                      )}
                      <DropdownItem onSelect={() => onViewPaper(paper)}>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Open Paper Sheet</span>
                      </DropdownItem>
                      <DropdownSeparator />
                      <DropdownItem destructive onSelect={() => onDeletePaper(paper.id)}>
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete Paper</span>
                      </DropdownItem>
                    </DropdownContent>
                  </Dropdown>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Section 3: Exam Preparation Insights */}
      <section aria-label="Exam Preparation Insights" className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Frequently Appearing Topics */}
        <Card variant="default">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[var(--color-brand)]" aria-hidden="true" />
              <CardTitle>Frequently Appearing Topics</CardTitle>
            </div>
            <CardDescription>High-yield topics observed across demo exam archives.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {insights.frequentTopics.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between gap-3 py-2 border-b last:border-b-0 border-[var(--card-border-subtle)]"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--color-text)] truncate">{item.name}</p>
                  <p className="text-xs text-[var(--color-text-muted)] font-tabular">{item.frequency}</p>
                </div>
                <Badge variant="brand" dot>
                  {item.trend}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Topics Requiring More Practice */}
        <Card variant="default">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[var(--color-focus-amber)]" aria-hidden="true" />
              <CardTitle>Topics Requiring More Practice</CardTitle>
            </div>
            <CardDescription>Prioritize these areas before generating your next mock exam.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {insights.weakPracticeTopics.map((item) => (
              <div
                key={item.name}
                className="space-y-1.5 py-2 border-b last:border-b-0 border-[var(--card-border-subtle)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[var(--color-text)] truncate">{item.name}</p>
                  <span className="text-xs font-bold font-tabular text-[var(--color-focus-amber)] shrink-0">
                    {item.accuracy}% accuracy
                  </span>
                </div>
                <Progress value={item.accuracy} max={100} color="var(--color-focus-amber)" size="sm" />
                <p className="text-[11px] text-[var(--color-text-muted)]">{item.recommendedAction}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Practice Performance Chart */}
        <Card variant="default">
          <CardHeader>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[var(--color-study-teal)]" aria-hidden="true" />
              <CardTitle>Recent Practice Performance</CardTitle>
            </div>
            <CardDescription>Score trajectory across recent demo model paper attempts.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={insights.recentPerformance} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 12, fill: 'var(--chart-axis)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 12, fill: 'var(--chart-axis)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <RechartsTooltip content={<PerformanceTooltip />} />
                  <Bar
                    dataKey="score"
                    fill="var(--chart-primary)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={42}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Exam Preparation Progress */}
        <Card variant="default">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <CardTitle>Exam Preparation Progress</CardTitle>
            </div>
            <CardDescription>Readiness breakdown across syllabus, writing depth, and pacing.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--color-text)]">Overall Exam Readiness</span>
                <span className="font-bold font-tabular text-[var(--color-text)]">
                  {insights.preparationProgress.overallReadinessPct}%
                </span>
              </div>
              <Progress value={insights.preparationProgress.overallReadinessPct} size="default" color="var(--color-brand)" />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--color-text-secondary)]">Syllabus Coverage</span>
                <span className="font-semibold font-tabular text-[var(--color-text)]">
                  {insights.preparationProgress.syllabusCoveredPct}%
                </span>
              </div>
              <Progress value={insights.preparationProgress.syllabusCoveredPct} size="sm" color="var(--color-success)" />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--color-text-secondary)]">Descriptive Answer Depth</span>
                <span className="font-semibold font-tabular text-[var(--color-text)]">
                  {insights.preparationProgress.descriptiveWritingCadencePct}%
                </span>
              </div>
              <Progress value={insights.preparationProgress.descriptiveWritingCadencePct} size="sm" color="var(--color-academic-indigo)" />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--color-text-secondary)]">Timed Completion Pacing</span>
                <span className="font-semibold font-tabular text-[var(--color-text)]">
                  {insights.preparationProgress.timedCompletionPct}%
                </span>
              </div>
              <Progress value={insights.preparationProgress.timedCompletionPct} size="sm" color="var(--color-study-teal)" />
            </div>

            <div className="pt-2 border-t border-[var(--card-border-subtle)] flex items-center justify-between text-xs text-[var(--color-text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Prototype readiness metrics (demo data)</span>
              </span>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
