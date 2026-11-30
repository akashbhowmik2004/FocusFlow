import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  Clock,
  FileText,
  Info,
  Layers,
  PieChart,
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
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import Progress from '@/components/ui/Progress'

function TopicFrequencyTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null
  const row = payload[0]?.payload
  if (!row) return null
  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5 shadow-md text-xs space-y-0.5">
      <p className="font-bold text-[var(--color-text)]">{row.topic}</p>
      <p className="text-[var(--color-brand)] font-semibold font-tabular">
        {row.occurrences} occurrences ({row.weightPct}% share)
      </p>
      <p className="text-[var(--color-text-muted)] font-tabular">
        Appeared in {row.papersAppeared} papers
      </p>
    </div>
  )
}

export default function PaperAnalysisStep({
  analysisData,
  selectedFileCount = 0,
  onBack,
  onContinue,
}) {
  const { examStructure, topicFrequency, questionPatterns, difficultyDistribution, unitCoverage } =
    analysisData

  const chartData = topicFrequency.map((item) => ({
    ...item,
    shortName: item.topic.split('&')[0].trim(),
  }))

  return (
    <div className="space-y-6">
      {/* Header + Demo Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-text)]">
              Exam Pattern Analysis
            </h2>
            <Badge variant="warning" dot>
              {analysisData.badgeLabel}
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-[var(--color-text-secondary)]">
            {selectedFileCount > 0
              ? `Showing prototype analysis template alongside your ${selectedFileCount} locally staged PDF(s).`
              : 'Showing prototype exam pattern breakdown using demonstration data.'}
          </p>
        </div>

        <Button type="button" variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Upload</span>
        </Button>
      </div>

      {/* Mandatory Analysis Disclaimer Banner */}
      <div
        role="note"
        className="rounded-xl border border-[var(--color-info-border)] bg-[var(--color-info-light)] p-4 flex items-start gap-3"
      >
        <Info className="w-4 h-4 text-[var(--color-info-text)] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-xs text-[var(--color-info-text)] leading-relaxed">
          <p className="font-bold">Demo Analysis Mode</p>
          <p className="mt-0.5">{analysisData.disclaimer}</p>
        </div>
      </div>

      {/* Exam Structure Summary */}
      <Card variant="default">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[var(--color-brand)]" aria-hidden="true" />
            <CardTitle>Exam Structure</CardTitle>
          </div>
          <CardDescription>
            Standardized mark distribution, timing, and section layout detected in the demo profile.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-lg border border-[var(--card-border-subtle)] bg-[var(--card-bg-subtle)] p-3">
              <span className="text-xs text-[var(--color-text-muted)] block">Full Marks</span>
              <span className="text-xl font-extrabold font-tabular text-[var(--color-text)]">
                {examStructure.fullMarks}
              </span>
            </div>
            <div className="rounded-lg border border-[var(--card-border-subtle)] bg-[var(--card-bg-subtle)] p-3">
              <span className="text-xs text-[var(--color-text-muted)] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                Duration
              </span>
              <span className="text-xl font-extrabold font-tabular text-[var(--color-text)]">
                {examStructure.durationLabel}
              </span>
            </div>
            <div className="rounded-lg border border-[var(--card-border-subtle)] bg-[var(--card-bg-subtle)] p-3">
              <span className="text-xs text-[var(--color-text-muted)] block">Sections</span>
              <span className="text-xl font-extrabold font-tabular text-[var(--color-text)]">
                {examStructure.sectionCount}
              </span>
            </div>
            <div className="rounded-lg border border-[var(--card-border-subtle)] bg-[var(--card-bg-subtle)] p-3">
              <span className="text-xs text-[var(--color-text-muted)] block">Total Questions</span>
              <span className="text-xl font-extrabold font-tabular text-[var(--color-text)]">
                {examStructure.totalQuestions}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--card-border-subtle)] text-[var(--color-text-muted)]">
                  <th className="py-2 pr-4 font-semibold">Section</th>
                  <th className="py-2 pr-4 font-semibold">Question Type</th>
                  <th className="py-2 pr-4 font-semibold text-right">Marks / Question</th>
                  <th className="py-2 pr-4 font-semibold text-right">Questions</th>
                  <th className="py-2 font-semibold text-right">Section Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--card-border-subtle)]">
                {examStructure.sections.map((sec) => (
                  <tr key={sec.name}>
                    <td className="py-2.5 pr-4 font-bold text-[var(--color-text)]">{sec.name}</td>
                    <td className="py-2.5 pr-4 text-[var(--color-text-secondary)]">{sec.label}</td>
                    <td className="py-2.5 pr-4 text-right font-tabular text-[var(--color-text)]">
                      {sec.marksPerQuestion}
                    </td>
                    <td className="py-2.5 pr-4 text-right font-tabular text-[var(--color-text)]">
                      {sec.count}
                    </td>
                    <td className="py-2.5 text-right font-bold font-tabular text-[var(--color-brand)]">
                      {sec.totalMarks} marks
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Topic Frequency + Question Patterns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card variant="default">
          <CardHeader>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[var(--color-brand)]" aria-hidden="true" />
              <CardTitle>Topic Frequency</CardTitle>
            </div>
            <CardDescription>Occurrences across previous-year question sets (demo data).</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 16, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} axisLine={false} tickLine={false} />
                  <YAxis
                    type="category"
                    dataKey="shortName"
                    width={145}
                    tick={{ fontSize: 11, fill: 'var(--chart-axis)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <RechartsTooltip content={<TopicFrequencyTooltip />} />
                  <Bar dataKey="occurrences" fill="var(--chart-primary)" radius={[0, 6, 6, 0]} maxBarSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2 pt-2 border-t border-[var(--card-border-subtle)]">
              {topicFrequency.map((t, index) => (
                <div key={t.topic} className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--color-text)] font-medium truncate">
                    <span className="font-tabular text-[var(--color-text-muted)] mr-1.5">#{index + 1}</span>
                    {t.topic}
                  </span>
                  <span className="font-tabular text-[var(--color-text-secondary)] shrink-0">
                    {t.occurrences}× · {t.papersAppeared}/{analysisData.papersAnalyzedCount} papers
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card variant="default">
          <CardHeader>
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[var(--color-academic-indigo)]" aria-hidden="true" />
              <CardTitle>Question Pattern Analysis</CardTitle>
            </div>
            <CardDescription>Distribution of cognitive task types in past papers.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3.5">
            {questionPatterns.map((item) => (
              <div key={item.pattern} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--color-text)]">{item.pattern}</span>
                  <span className="font-tabular text-[var(--color-text-secondary)]">
                    {item.count} questions ({item.sharePct}%)
                  </span>
                </div>
                <Progress value={item.sharePct} max={40} size="sm" color="var(--color-academic-indigo)" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Difficulty Distribution & Unit Coverage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card variant="default">
          <CardHeader>
            <div className="flex items-center gap-2">
              <PieChart className="w-4 h-4 text-[var(--color-focus-amber)]" aria-hidden="true" />
              <CardTitle>Difficulty Distribution</CardTitle>
            </div>
            <CardDescription>Estimated cognitive load split across past papers.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {difficultyDistribution.map((diff) => {
              const colorVar =
                diff.tone === 'emerald'
                  ? 'var(--color-success)'
                  : diff.tone === 'amber'
                  ? 'var(--color-focus-amber)'
                  : 'var(--color-soft-coral)'
              return (
                <div key={diff.level} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--color-text)]">{diff.level}</span>
                    <span className="font-tabular text-[var(--color-text-secondary)]">
                      {diff.percentage}% (~{diff.marksShare} marks)
                    </span>
                  </div>
                  <Progress value={diff.percentage} max={100} size="default" color={colorVar} />
                </div>
              )
            })}
          </CardContent>
        </Card>

        <Card variant="default">
          <CardHeader>
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[var(--color-study-teal)]" aria-hidden="true" />
              <CardTitle>Unit Coverage</CardTitle>
            </div>
            <CardDescription>Syllabus unit share observed across the demo exam set.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3.5">
            {unitCoverage.map((u) => (
              <div key={u.unit} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[var(--color-text)] truncate">{u.unit}</span>
                  <span className="font-tabular font-semibold text-[var(--color-text-secondary)] shrink-0">
                    {u.coveragePct}% (~{u.marksAvg}m)
                  </span>
                </div>
                <Progress value={u.coveragePct} max={35} size="sm" color="var(--color-study-teal)" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Footer Navigation */}
      <div className="flex items-center justify-between gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onBack}>
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Upload</span>
        </Button>

        <Button type="button" variant="primary" size="lg" onClick={onContinue}>
          <span>Continue to Paper Configuration</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  )
}
