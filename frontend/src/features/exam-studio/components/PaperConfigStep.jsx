import {
  ArrowLeft,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import NativeSelect from '@/components/ui/NativeSelect'
import { EXAM_STUDIO_SUBJECTS } from '../data/examStudioMockData'
import { calculateSectionTotalMarks } from '../utils/examStudioUtils'
import { cn } from '@/lib/utils'

const DIFFICULTY_OPTIONS = [
  { id: 'balanced', label: 'Balanced' },
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'difficult', label: 'Difficult' },
]

const COVERAGE_OPTIONS = [
  { id: 'all-units', label: 'All units' },
  { id: 'balanced-syllabus', label: 'Balanced syllabus coverage' },
  { id: 'frequent-topics', label: 'Frequently appearing topics' },
  { id: 'weak-topics', label: 'Focus on weak topics' },
]

const QUESTION_TYPE_OPTIONS = [
  { id: 'short-answer', label: 'Short answer' },
  { id: 'medium-answer', label: 'Medium answer' },
  { id: 'long-answer', label: 'Long answer' },
  { id: 'mcq', label: 'MCQ' },
  { id: 'numerical', label: 'Numerical' },
  { id: 'problem-solving', label: 'Problem solving' },
]

const SECTION_QUESTION_TYPES = [
  'Short Answer',
  'Medium Answer',
  'Long Answer',
  'MCQ',
  'Numerical',
  'Problem Solving',
]

const ADDITIONAL_CHECKBOXES = [
  { key: 'followPattern', label: 'Follow previous-year paper pattern' },
  { key: 'includeFrequentTopics', label: 'Include frequently appearing topics' },
  { key: 'prioritizeWeakTopics', label: 'Prioritize weak topics' },
  { key: 'avoidRepeatingQuestions', label: 'Avoid repeating questions from previous model papers' },
  { key: 'includeAllUnits', label: 'Include questions from all units' },
]

export default function PaperConfigStep({
  config,
  totals,
  onChangeConfig,
  onBack,
  onGenerate,
}) {
  const updateField = (field, value) => {
    onChangeConfig((prev) => ({ ...prev, [field]: value }))
  }

  const toggleQuestionType = (typeId) => {
    onChangeConfig((prev) => {
      const exists = prev.questionTypes.includes(typeId)
      const next = exists
        ? prev.questionTypes.filter((t) => t !== typeId)
        : [...prev.questionTypes, typeId]
      return {
        ...prev,
        questionTypes: next.length > 0 ? next : [typeId],
      }
    })
  }

  const toggleOptionCheckbox = (key) => {
    onChangeConfig((prev) => ({
      ...prev,
      options: {
        ...prev.options,
        [key]: !prev.options?.[key],
      },
    }))
  }

  const updateSection = (idx, field, value) => {
    onChangeConfig((prev) => ({
      ...prev,
      sections: prev.sections.map((sec, sIdx) =>
        sIdx === idx ? { ...sec, [field]: value } : sec,
      ),
    }))
  }

  const addSection = () => {
    onChangeConfig((prev) => {
      const nextLetter = String.fromCharCode(65 + prev.sections.length)
      return {
        ...prev,
        sections: [
          ...prev.sections,
          {
            id: `sec-${Date.now()}`,
            name: `Section ${nextLetter} — Custom`,
            questionType: 'Medium Answer',
            marksPerQuestion: 5,
            questionCount: 2,
            instructions: 'Answer all questions in this section clearly.',
          },
        ],
      }
    })
  }

  const removeSection = (idx) => {
    onChangeConfig((prev) => {
      if (prev.sections.length <= 1) return prev
      return {
        ...prev,
        sections: prev.sections.filter((_, sIdx) => sIdx !== idx),
      }
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-text)]">
              Configure Model Paper
            </h2>
            <Badge variant="brand" dot>
              Step 3 · Blueprint &amp; Preferences
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] mt-1">
            Customize exam metadata, section mark distributions, and focus preferences before generating a demo model paper.
          </p>
        </div>

        <Button type="button" variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Analysis</span>
        </Button>
      </div>

      {/* Basic Information */}
      <Card variant="default">
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
          <CardDescription>
            Core paper details. Total marks are dynamically calculated from your configured sections below.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <NativeSelect
            label="Subject"
            value={config.subject}
            onChange={(e) => updateField('subject', e.target.value)}
          >
            {EXAM_STUDIO_SUBJECTS.map((subj) => (
              <option key={subj} value={subj}>
                {subj}
              </option>
            ))}
          </NativeSelect>

          <Input
            label="Paper Title"
            value={config.paperTitle}
            onChange={(e) => updateField('paperTitle', e.target.value)}
            placeholder="e.g., DBMS End-Semester Model Paper"
          />

          <NativeSelect
            label="Exam Format"
            value={config.examFormat}
            onChange={(e) => updateField('examFormat', e.target.value)}
          >
            <option value="University End-Semester Descriptive">University End-Semester Descriptive</option>
            <option value="Mid-Semester Assessment">Mid-Semester Assessment</option>
            <option value="Mixed Objective & Descriptive">Mixed Objective &amp; Descriptive</option>
            <option value="Timed Rapid Practice Set">Timed Rapid Practice Set</option>
          </NativeSelect>

          <Input
            label="Duration (minutes)"
            type="number"
            min={15}
            max={300}
            value={config.durationMinutes}
            onChange={(e) => updateField('durationMinutes', Math.max(15, Number(e.target.value) || 60))}
          />

          <div>
            <span className="block text-sm font-medium text-[var(--color-text)] mb-1.5">
              Total Marks (Calculated)
            </span>
            <div className="h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-subtle)] flex items-center justify-between text-sm font-bold font-tabular text-[var(--color-text)]">
              <span>{totals.totalMarks} marks</span>
              <span className="text-xs font-medium text-[var(--color-text-muted)]">
                {totals.totalQuestions} questions
              </span>
            </div>
          </div>

          <div className="flex items-end pb-1">
            <label className="flex items-center gap-2.5 text-xs font-medium text-[var(--color-text)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={Boolean(config.allowPauseInExam)}
                onChange={(e) => updateField('allowPauseInExam', e.target.checked)}
                className="h-4 w-4 rounded border-[var(--color-border)] accent-[var(--color-brand)]"
              />
              <span>Permit pausing timer during online exam</span>
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Generation Preferences */}
      <Card variant="default">
        <CardHeader>
          <CardTitle>Generation Preferences</CardTitle>
          <CardDescription>
            Tune difficulty, syllabus scope, question formats, and pattern rules.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Difficulty & Topic Coverage */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-[var(--color-text)]">
                Difficulty Level
              </span>
              <div className="grid grid-cols-2 gap-2">
                {DIFFICULTY_OPTIONS.map((opt) => {
                  const selected = config.difficulty === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateField('difficulty', opt.id)}
                      className={cn(
                        'px-3 py-2 rounded-lg border text-xs font-semibold text-left transition-colors cursor-pointer',
                        selected
                          ? 'border-[var(--color-brand)] bg-[var(--color-emerald-tint)] text-[var(--color-brand-text)]'
                          : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)]',
                      )}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-semibold text-[var(--color-text)]">
                Topic Coverage
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {COVERAGE_OPTIONS.map((opt) => {
                  const selected = config.topicCoverage === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateField('topicCoverage', opt.id)}
                      className={cn(
                        'px-3 py-2 rounded-lg border text-xs font-semibold text-left transition-colors cursor-pointer',
                        selected
                          ? 'border-[var(--color-brand)] bg-[var(--color-emerald-tint)] text-[var(--color-brand-text)]'
                          : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)]',
                      )}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Question Types */}
          <div className="space-y-2 pt-2 border-t border-[var(--card-border-subtle)]">
            <span className="block text-xs font-semibold text-[var(--color-text)]">
              Question Types Included
            </span>
            <div className="flex flex-wrap gap-2">
              {QUESTION_TYPE_OPTIONS.map((qt) => {
                const active = config.questionTypes.includes(qt.id)
                return (
                  <button
                    key={qt.id}
                    type="button"
                    onClick={() => toggleQuestionType(qt.id)}
                    aria-pressed={active}
                    className={cn(
                      'px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer',
                      active
                        ? 'border-[var(--color-brand)] bg-[var(--color-brand)] text-white'
                        : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)]',
                    )}
                  >
                    {qt.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Additional Options Checkboxes */}
          <div className="space-y-2.5 pt-2 border-t border-[var(--card-border-subtle)]">
            <span className="block text-xs font-semibold text-[var(--color-text)]">
              Additional Pattern &amp; Coverage Rules
            </span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {ADDITIONAL_CHECKBOXES.map((item) => (
                <label
                  key={item.key}
                  className="flex items-center gap-2.5 rounded-lg border border-[var(--card-border-subtle)] bg-[var(--card-bg-subtle)]/40 px-3 py-2 text-xs font-medium text-[var(--color-text)] cursor-pointer select-none hover:border-[var(--color-border-hover)]"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(config.options?.[item.key])}
                    onChange={() => toggleOptionCheckbox(item.key)}
                    className="h-4 w-4 rounded border-[var(--color-border)] accent-[var(--color-brand)]"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section Configuration */}
      <Card variant="default">
        <CardHeader
          action={
            <Button type="button" variant="secondary" size="sm" onClick={addSection}>
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Section</span>
            </Button>
          }
        >
          <CardTitle>Section Configuration</CardTitle>
          <CardDescription>
            Adjust sections, marks per question, and question counts. Totals update automatically.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="divide-y divide-[var(--card-border-subtle)]">
            {config.sections.map((sec, idx) => {
              const secTotal = calculateSectionTotalMarks(sec)
              return (
                <div key={sec.id || idx} className="py-4 first:pt-0 last:pb-0 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--color-text)]">
                      Section #{idx + 1} · <span className="font-tabular text-[var(--color-brand)]">{secTotal} marks</span>
                    </span>
                    {config.sections.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeSection(idx)}
                        className="text-xs text-[var(--color-text-muted)] hover:text-rose-600 h-7 px-2"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <Input
                      label="Section Name"
                      value={sec.name}
                      onChange={(e) => updateSection(idx, 'name', e.target.value)}
                    />
                    <NativeSelect
                      label="Question Type"
                      value={sec.questionType}
                      onChange={(e) => updateSection(idx, 'questionType', e.target.value)}
                    >
                      {SECTION_QUESTION_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </NativeSelect>
                    <Input
                      label="Marks / Question"
                      type="number"
                      min={1}
                      max={30}
                      value={sec.marksPerQuestion}
                      onChange={(e) =>
                        updateSection(idx, 'marksPerQuestion', Math.max(1, Number(e.target.value) || 1))
                      }
                    />
                    <Input
                      label="Questions"
                      type="number"
                      min={1}
                      max={30}
                      value={sec.questionCount}
                      onChange={(e) =>
                        updateSection(idx, 'questionCount', Math.max(1, Number(e.target.value) || 1))
                      }
                    />
                  </div>

                  <Input
                    label="Answer Instructions"
                    value={sec.instructions}
                    onChange={(e) => updateSection(idx, 'instructions', e.target.value)}
                    placeholder="Instructions displayed under this section header..."
                  />
                </div>
              )
            })}
          </div>

          <div className="rounded-lg border border-[var(--card-border-subtle)] bg-[var(--card-bg-subtle)] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[var(--color-text-secondary)]">
              Dynamic Blueprint Summary
            </span>
            <div className="flex items-center gap-4 font-tabular">
              <span className="text-[var(--color-text)]">
                Sections: <strong>{config.sections.length}</strong>
              </span>
              <span className="text-[var(--color-text)]">
                Questions: <strong>{totals.totalQuestions}</strong>
              </span>
              <span className="text-[var(--color-brand)] font-bold">
                Total Marks: {totals.totalMarks}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Footer Actions */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <Button type="button" variant="secondary" onClick={onBack}>
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Analysis</span>
        </Button>

        <Button type="button" variant="primary" size="lg" onClick={onGenerate}>
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>Generate Model Paper</span>
        </Button>
      </div>
    </div>
  )
}
