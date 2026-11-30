import { useMemo, useState } from 'react'
import {
  Archive,
  Calendar,
  Clock,
  Download,
  Eye,
  FilePlus2,
  Play,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Card, { CardContent } from '@/components/ui/Card'
import EmptyState from '@/components/ui/EmptyState'
import Input from '@/components/ui/Input'
import NativeSelect from '@/components/ui/NativeSelect'

function StatusBadge({ status }) {
  const variant =
    status === 'Attempted' ? 'success' : status === 'In Progress' ? 'warning' : 'info'
  return (
    <Badge variant={variant} dot>
      {status}
    </Badge>
  )
}

export default function SavedPapersView({
  papers = [],
  onViewPaper,
  onAttemptPaper,
  onReviewAttempt,
  onDownloadPdf,
  onDeletePaper,
  onCreateNew,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [subjectFilter, setSubjectFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortOrder, setSortOrder] = useState('newest')

  const subjectOptions = useMemo(() => {
    return Array.from(new Set(papers.map((p) => p.subject).filter(Boolean)))
  }, [papers])

  const filteredPapers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = papers.filter((p) => {
      const matchesSearch =
        !q ||
        (p.title || '').toLowerCase().includes(q) ||
        (p.subject || '').toLowerCase().includes(q)
      const matchesSubject = subjectFilter === 'all' || p.subject === subjectFilter
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter
      return matchesSearch && matchesSubject && matchesStatus
    })

    return [...list].sort((a, b) => {
      const dateA = a.generatedDate || ''
      const dateB = b.generatedDate || ''
      return sortOrder === 'oldest' ? dateA.localeCompare(dateB) : dateB.localeCompare(dateA)
    })
  }, [papers, searchQuery, subjectFilter, statusFilter, sortOrder])

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-text)]">
            Saved Model Papers
          </h2>
          <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] mt-0.5">
            Manage generated practice papers, launch timed attempts, and review past evaluations.
          </p>
        </div>

        <Button type="button" variant="primary" size="sm" onClick={onCreateNew}>
          <FilePlus2 className="w-4 h-4" aria-hidden="true" />
          <span>Create Model Paper</span>
        </Button>
      </div>

      {/* Filter & Sort Toolbar */}
      <Card variant="default">
        <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search paper title or subject..."
              aria-label="Search saved papers"
              className="pl-9"
            />
          </div>

          <NativeSelect
            aria-label="Filter by subject"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
          >
            <option value="all">All Subjects</option>
            {subjectOptions.map((subj) => (
              <option key={subj} value={subj}>
                {subj}
              </option>
            ))}
          </NativeSelect>

          <NativeSelect
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="Ready">Ready</option>
            <option value="In Progress">In Progress</option>
            <option value="Attempted">Attempted</option>
          </NativeSelect>

          <NativeSelect
            aria-label="Sort papers by date"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="newest">Sort: Newest first</option>
            <option value="oldest">Sort: Oldest first</option>
          </NativeSelect>
        </CardContent>
      </Card>

      {/* Saved Papers List or Empty State */}
      {filteredPapers.length === 0 ? (
        <Card variant="default">
          <EmptyState
            icon={Archive}
            title={papers.length === 0 ? 'No saved model papers yet' : 'No matching model papers'}
            description={
              papers.length === 0
                ? 'Create and save a demo model paper to build your personal exam archive.'
                : 'Try adjusting your search query or clearing subject/status filters.'
            }
            action={
              papers.length === 0 ? (
                <Button type="button" variant="primary" size="sm" onClick={onCreateNew}>
                  <FilePlus2 className="w-4 h-4" aria-hidden="true" />
                  <span>Create Model Paper</span>
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('')
                    setSubjectFilter('all')
                    setStatusFilter('all')
                  }}
                >
                  Clear Filters
                </Button>
              )
            }
            className="py-14"
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredPapers.map((paper) => {
            const bestPct =
              paper.bestScore != null && paper.totalMarks > 0
                ? Math.round((paper.bestScore / paper.totalMarks) * 100)
                : null

            return (
              <Card key={paper.id} variant="default" hover>
                <CardContent className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-2 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <StatusBadge status={paper.status} />
                      <span className="text-xs font-medium text-[var(--color-text-secondary)]">
                        {paper.subject}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-[var(--color-text)] truncate">
                      {paper.title}
                    </h3>

                    <div className="flex items-center gap-4 flex-wrap text-xs text-[var(--color-text-muted)] font-tabular">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                        Generated: {paper.generatedDate}
                      </span>
                      <span>
                        Total Marks: <strong className="text-[var(--color-text)]">{paper.totalMarks}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {paper.durationMinutes} min
                      </span>
                      <span>
                        Attempts: <strong className="text-[var(--color-text)]">{paper.attemptCount || 0}</strong>
                      </span>
                      <span>
                        Best Score:{' '}
                        <strong className="text-[var(--color-text)]">
                          {paper.bestScore != null ? `${paper.bestScore}/${paper.totalMarks} (${bestPct}%)` : '—'}
                        </strong>
                      </span>
                      <span>
                        Last Attempted: <strong className="text-[var(--color-text)]">{paper.lastAttemptedDate || 'Never'}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap shrink-0">
                    <Button type="button" variant="secondary" size="sm" onClick={() => onViewPaper(paper)}>
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>View Paper</span>
                    </Button>

                    <Button type="button" variant="primary" size="sm" onClick={() => onAttemptPaper(paper)}>
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{paper.attemptCount > 0 ? 'Attempt Again' : 'Attempt Online'}</span>
                    </Button>

                    {paper.attemptCount > 0 && (
                      <Button type="button" variant="outline" size="sm" onClick={() => onReviewAttempt(paper)}>
                        <Sparkles className="w-3.5 h-3.5 text-[var(--color-brand)]" aria-hidden="true" />
                        <span>Review Previous Attempt</span>
                      </Button>
                    )}

                    <Button type="button" variant="outline" size="sm" onClick={onDownloadPdf}>
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Download PDF</span>
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => onDeletePaper(paper.id)}
                      aria-label={`Delete ${paper.title}`}
                      className="text-[var(--color-text-muted)] hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
