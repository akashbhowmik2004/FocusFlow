import { useRef, useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  FileUp,
  Info,
  Loader2,
  Sparkles,
  Trash2,
} from 'lucide-react'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import EmptyState from '@/components/ui/EmptyState'
import Progress from '@/components/ui/Progress'
import {
  MAX_PAPER_FILE_SIZE_MB,
  MIN_RECOMMENDED_PAPERS,
} from '../data/examStudioMockData'
import { formatFileSize } from '../utils/examStudioUtils'
import { cn } from '@/lib/utils'

export default function PaperUploadStep({
  uploadedFiles = [],
  validCount = 0,
  readyCount = 0,
  uploadErrors = [],
  onAddFiles,
  onRemoveFile,
  onLoadSampleFiles,
  onContinue,
  onBackToDashboard,
}) {
  const fileInputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)

  const invalidCount = uploadedFiles.filter((f) => f.status === 'invalid').length
  const hasAnyUploading = uploadedFiles.some((f) => f.status === 'uploading')
  const meetsMinimum = readyCount >= MIN_RECOMMENDED_PAPERS && !hasAnyUploading
  const tooFewPapers = validCount > 0 && validCount < MIN_RECOMMENDED_PAPERS

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    if (e.dataTransfer?.files?.length) {
      onAddFiles(e.dataTransfer.files)
    }
  }

  const handleFileChange = (e) => {
    if (e.target.files?.length) {
      onAddFiles(e.target.files)
    }
    e.target.value = ''
  }

  return (
    <div className="space-y-6">
      {/* Page Title & Step Intro */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-text)]">
              Create Model Paper
            </h2>
            <Badge variant="info" dot>
              Step 1 · Upload Previous Papers
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] mt-1">
            Select previous-year PDF question papers from your device. Files remain in local browser state for this UI prototype.
          </p>
        </div>

        <Button type="button" variant="ghost" size="sm" onClick={onBackToDashboard}>
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Overview</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left/Main Column: Drag & Drop + File List */}
        <div className="lg:col-span-2 space-y-5">
          {/* Drag and Drop Zone */}
          <Card variant="default">
            <CardContent className="p-5">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                multiple
                onChange={handleFileChange}
                className="sr-only"
                aria-label="Upload previous-year question paper PDFs"
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault()
                  setIsDragging(true)
                }}
                onDragLeave={(e) => {
                  e.preventDefault()
                  setIsDragging(false)
                }}
                onDrop={handleDrop}
                className={cn(
                  'rounded-xl border-2 border-dashed p-8 text-center transition-colors cursor-pointer',
                  isDragging
                    ? 'border-[var(--color-brand)] bg-[var(--color-emerald-tint)]'
                    : 'border-[var(--color-border)] bg-[var(--card-bg-subtle)]/40 hover:border-[var(--color-border-hover)] hover:bg-[var(--card-bg-subtle)]',
                )}
              >
                <div className="w-12 h-12 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-center mx-auto mb-3 text-[var(--color-brand)] shadow-2xs">
                  <FileUp className="w-6 h-6" aria-hidden="true" />
                </div>

                <h3 className="text-sm sm:text-base font-bold text-[var(--color-text)]">
                  Drag &amp; drop previous-year PDF papers here
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)] mt-1 max-w-md mx-auto">
                  Or click to browse local PDFs. Minimum {MIN_RECOMMENDED_PAPERS} papers required · Recommended 3–5 papers · Max {MAX_PAPER_FILE_SIZE_MB} MB per file.
                </p>

                <div className="mt-4 flex items-center justify-center gap-2.5 flex-wrap">
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      fileInputRef.current?.click()
                    }}
                  >
                    <FileUp className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Select PDF Files</span>
                  </Button>

                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      onLoadSampleFiles()
                    }}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[var(--color-brand)]" aria-hidden="true" />
                    <span>Load 3 Sample PDFs (Demo)</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Status Banners: Errors / Minimum Paper Warning / Ready State */}
          {uploadErrors.length > 0 && (
            <div
              role="alert"
              className="rounded-xl border border-[var(--color-error-border)] bg-[var(--color-error-light)] p-4 flex items-start gap-3"
            >
              <AlertCircle className="w-4 h-4 text-[var(--color-error-text)] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1 text-xs text-[var(--color-error-text)]">
                <p className="font-bold">Invalid file selection detected</p>
                <ul className="list-disc pl-4 space-y-0.5">
                  {uploadErrors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {tooFewPapers && (
            <div
              role="status"
              className="rounded-xl border border-[var(--color-warning-border)] bg-[var(--color-warning-light)] p-4 flex items-start gap-3"
            >
              <AlertTriangle className="w-4 h-4 text-[var(--color-warning-text)] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs text-[var(--color-warning-text)]">
                <p className="font-bold">Too few papers selected ({validCount} of {MIN_RECOMMENDED_PAPERS} minimum)</p>
                <p className="mt-0.5">
                  Please add at least {MIN_RECOMMENDED_PAPERS - validCount} more valid PDF paper to unlock the analysis step. Uploading 3 papers is recommended.
                </p>
              </div>
            </div>
          )}

          {meetsMinimum && (
            <div
              role="status"
              className="rounded-xl border border-[var(--color-success-border)] bg-[var(--color-success-light)] p-4 flex items-center justify-between gap-3 flex-wrap"
            >
              <div className="flex items-start gap-2.5 text-xs text-[var(--color-success-text)]">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-bold">Ready to continue ({readyCount} PDFs queued locally)</p>
                  <p className="mt-0.5">
                    {readyCount >= 3
                      ? 'Optimal 3+ paper set reached for demonstration pattern review.'
                      : 'Minimum met. Adding a 3rd paper is recommended for broader coverage.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Selected Files List */}
          <Card variant="default">
            <CardHeader
              action={
                <div className="flex items-center gap-2 text-xs font-tabular">
                  <Badge variant="default">
                    {readyCount} ready
                  </Badge>
                  {invalidCount > 0 && (
                    <Badge variant="error" dot>
                      {invalidCount} invalid
                    </Badge>
                  )}
                </div>
              }
            >
              <CardTitle>Selected Question Papers</CardTitle>
              <CardDescription>
                Manage your local selection before proceeding to the demo analysis preview.
              </CardDescription>
            </CardHeader>

            <CardContent className="p-0">
              {uploadedFiles.length === 0 ? (
                <EmptyState
                  icon={FileText}
                  title="No question papers selected yet"
                  description="Select at least 2 PDF files (3 recommended) using the upload zone above, or load sample PDFs to try the workflow."
                  className="py-10"
                />
              ) : (
                <ul className="divide-y divide-[var(--card-border-subtle)]">
                  {uploadedFiles.map((file) => {
                    const isInvalid = file.status === 'invalid'
                    const isUploading = file.status === 'uploading'
                    const isReady = file.status === 'ready'

                    return (
                      <li
                        key={file.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <div
                            className={cn(
                              'w-9 h-9 rounded-lg border flex items-center justify-center shrink-0',
                              isInvalid
                                ? 'bg-[var(--color-error-light)] border-[var(--color-error-border)] text-[var(--color-error-text)]'
                                : 'bg-[var(--color-bg-subtle)] border-[var(--color-border)] text-[var(--color-brand)]',
                            )}
                          >
                            <FileText className="w-4 h-4" aria-hidden="true" />
                          </div>

                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-sm font-semibold text-[var(--color-text)] truncate">
                                {file.name}
                              </p>
                              {isReady && (
                                <Badge variant="success" dot>
                                  Ready to continue
                                </Badge>
                              )}
                              {isUploading && (
                                <Badge variant="info" dot>
                                  <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                                  Staging locally...
                                </Badge>
                              )}
                              {isInvalid && (
                                <Badge variant="error" dot>
                                  Invalid file
                                </Badge>
                              )}
                            </div>

                            <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)] font-tabular">
                              <span>{formatFileSize(file.size)}</span>
                              {file.isDemoSample && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>Sample Demo PDF</span>
                                </>
                              )}
                              {file.error && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-[var(--color-error-text)] font-medium">
                                    {file.error}
                                  </span>
                                </>
                              )}
                            </div>

                            {!isInvalid && (
                              <div className="pt-1 max-w-sm">
                                <Progress
                                  value={file.progress}
                                  max={100}
                                  size="sm"
                                  color={isReady ? 'var(--color-success)' : 'var(--color-brand)'}
                                />
                              </div>
                            )}
                          </div>
                        </div>

                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => onRemoveFile(file.id)}
                          aria-label={`Remove ${file.name}`}
                          className="text-[var(--color-text-muted)] hover:text-rose-600 self-end sm:self-center shrink-0"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                          <span>Remove</span>
                        </Button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Bottom Continue Action */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-xs text-[var(--color-text-muted)]">
              {meetsMinimum
                ? 'Next: Review demo paper structure and topic frequency.'
                : `Select at least ${MIN_RECOMMENDED_PAPERS} valid PDFs to continue.`}
            </span>

            <Button
              type="button"
              variant="primary"
              size="lg"
              disabled={!meetsMinimum}
              onClick={onContinue}
            >
              <span>Continue to Paper Analysis</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </div>
        </div>

        {/* Right Column: Guidance & Why Multiple Papers Matter */}
        <aside className="space-y-4">
          <Card variant="default">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-[var(--color-brand)]" aria-hidden="true" />
                <CardTitle>Why multiple papers matter</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-[var(--color-text-secondary)] leading-relaxed">
              <p>
                A single previous paper only captures one exam sitting. Comparing <strong>3–5 previous-year papers</strong> reveals recurring syllabus themes and structural weightings:
              </p>
              <ul className="space-y-2 list-disc pl-4">
                <li>
                  <strong>Topic persistence:</strong> Distinguishes must-know core chapters from one-off questions.
                </li>
                <li>
                  <strong>Section blueprints:</strong> Identifies stable short, medium, and long-answer mark splits.
                </li>
                <li>
                  <strong>Question phrasing style:</strong> Captures whether exams lean toward derivations, SQL/code, or conceptual comparisons.
                </li>
              </ul>
              <div className="pt-2 border-t border-[var(--card-border-subtle)] text-[11px] text-[var(--color-text-muted)]">
                Prototype note: Files selected here validate locally and are not uploaded to any server or AI backend.
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}
