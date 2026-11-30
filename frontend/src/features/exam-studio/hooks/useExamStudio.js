import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import {
  DEFAULT_PAPER_CONFIG,
  DEMO_SAMPLE_FILES,
  MOCK_EXAM_EVALUATION,
  MOCK_EXAM_INSIGHTS,
  MOCK_MODEL_PAPERS,
  MOCK_PAPER_ANALYSIS,
} from '../data/examStudioMockData'
import {
  buildDemoEvaluationForAttempt,
  buildDemoPaperFromConfig,
  calculateConfigTotals,
  flattenPaperQuestions,
  validatePdfFile,
} from '../utils/examStudioUtils'

/**
 * Frontend-only state management hook for AI Exam Studio.
 * Designed so mock datasets can be replaced with API services in a later phase.
 */
export function useExamStudio() {
  // Primary studio views:
  // 'dashboard' | 'upload' | 'analysis' | 'configure' | 'preview' | 'exam' | 'results' | 'saved'
  const [activeView, setActiveView] = useState('dashboard')

  // Upload step local state
  const [uploadedFiles, setUploadedFiles] = useState([])
  const [uploadErrors, setUploadErrors] = useState([])
  const uploadTimersRef = useRef([])

  // Config & generated paper state
  const [paperConfig, setPaperConfig] = useState(DEFAULT_PAPER_CONFIG)
  const [generationCount, setGenerationCount] = useState(0)
  const [savedPapers, setSavedPapers] = useState(MOCK_MODEL_PAPERS)
  const [activePaper, setActivePaper] = useState(MOCK_MODEL_PAPERS[0])

  // Online exam state
  const [examStarted, setExamStarted] = useState(false)
  const [examPaused, setExamPaused] = useState(false)
  const [remainingSeconds, setRemainingSeconds] = useState(180 * 60)
  const [totalExamSeconds, setTotalExamSeconds] = useState(180 * 60)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [markedForReview, setMarkedForReview] = useState({})
  const warned15Ref = useRef(false)
  const warned5Ref = useRef(false)

  // Evaluation results map keyed by attemptId (seeded with demo evaluation)
  const [evaluationsById, setEvaluationsById] = useState({
    [MOCK_EXAM_EVALUATION.attemptId]: MOCK_EXAM_EVALUATION,
  })
  const [activeResultId, setActiveResultId] = useState(MOCK_EXAM_EVALUATION.attemptId)

  // Clean up simulated progress timers on unmount
  useEffect(() => {
    const timers = uploadTimersRef.current
    return () => {
      timers.forEach((t) => clearTimeout(t))
    }
  }, [])

  // Countdown timer: runs ONLY during an active, unpaused demo examination
  useEffect(() => {
    if (activeView !== 'exam' || !examStarted || examPaused) return undefined
    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        const next = prev <= 1 ? 0 : prev - 1
        if (!warned15Ref.current && next <= 15 * 60 && next > 5 * 60) {
          warned15Ref.current = true
          toast.warning('15 minutes remaining in the examination.')
        } else if (!warned5Ref.current && next <= 5 * 60 && next > 0) {
          warned5Ref.current = true
          toast.warning('5 minutes remaining! Review and submit your answers.')
        }
        if (next === 0) {
          clearInterval(interval)
        }
        return next
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [activeView, examStarted, examPaused])

  // Dashboard computed metrics (derived from local mock state)
  const dashboardStats = useMemo(() => {
    const previousPapersCount = Math.max(12, 9 + uploadedFiles.filter((f) => f.status === 'ready').length)
    const generatedCount = savedPapers.length
    const attemptedPapers = savedPapers.filter((p) => (p.attemptCount || 0) > 0)
    const examsAttempted = attemptedPapers.reduce((sum, p) => sum + (p.attemptCount || 0), 0)
    const avgScore =
      attemptedPapers.length > 0
        ? Math.round(
            attemptedPapers.reduce((sum, p) => {
              const pct = p.totalMarks > 0 && p.bestScore != null ? (p.bestScore / p.totalMarks) * 100 : 0
              return sum + pct
            }, 0) / attemptedPapers.length,
          )
        : 0

    return {
      previousPapersUploaded: previousPapersCount,
      modelPapersGenerated: generatedCount,
      examsAttempted,
      averagePracticeScore: avgScore,
    }
  }, [uploadedFiles, savedPapers])

  const configTotals = useMemo(
    () => calculateConfigTotals(paperConfig.sections),
    [paperConfig.sections],
  )

  const validUploadedFiles = useMemo(
    () => uploadedFiles.filter((f) => f.status === 'ready' || f.status === 'uploading'),
    [uploadedFiles],
  )

  const readyUploadedCount = useMemo(
    () => uploadedFiles.filter((f) => f.status === 'ready').length,
    [uploadedFiles],
  )

  // File upload handlers (frontend-only simulation, no server calls)
  const addSelectedFiles = useCallback((fileList) => {
    const incoming = Array.from(fileList || [])
    if (incoming.length === 0) return

    const newErrors = []
    const itemsToAdd = []

    incoming.forEach((file, idx) => {
      const check = validatePdfFile(file)
      const id = `file-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`
      if (!check.valid) {
        newErrors.push(`${file.name}: ${check.error}`)
        itemsToAdd.push({
          id,
          name: file.name,
          size: file.size || 0,
          type: file.type || 'unknown',
          status: 'invalid',
          error: check.error,
          progress: 0,
        })
      } else {
        itemsToAdd.push({
          id,
          name: file.name,
          size: file.size || 0,
          type: 'application/pdf',
          status: 'uploading',
          error: null,
          progress: 35,
        })

        // Simulate local UI progress bar completion
        const t1 = setTimeout(() => {
          setUploadedFiles((prev) =>
            prev.map((item) => (item.id === id ? { ...item, progress: 75 } : item)),
          )
        }, 220)
        const t2 = setTimeout(() => {
          setUploadedFiles((prev) =>
            prev.map((item) => (item.id === id ? { ...item, progress: 100, status: 'ready' } : item)),
          )
        }, 520)
        uploadTimersRef.current.push(t1, t2)
      }
    })

    if (newErrors.length > 0) {
      setUploadErrors(newErrors)
      toast.error('Some selected files could not be accepted. Check the file list.')
    } else {
      setUploadErrors([])
    }

    setUploadedFiles((prev) => [...prev, ...itemsToAdd])
  }, [])

  const removeUploadedFile = useCallback((fileId) => {
    setUploadedFiles((prev) => prev.filter((item) => item.id !== fileId))
  }, [])

  const loadSampleDemoFiles = useCallback(() => {
    setUploadErrors([])
    setUploadedFiles(
      DEMO_SAMPLE_FILES.map((item) => ({
        ...item,
        id: `${item.id}-${Date.now()}`,
      })),
    )
    toast.success('Loaded 3 sample PDF references into local UI state.')
  }, [])

  // Workflow transitions
  const startCreateWorkflow = useCallback(() => {
    setActiveView('upload')
  }, [])

  const generateDemoPaper = useCallback(() => {
    const nextPaper = buildDemoPaperFromConfig(paperConfig, generationCount)
    setGenerationCount((c) => c + 1)
    setActivePaper(nextPaper)
    setActiveView('preview')
    toast.success('Demo model paper prepared.')
  }, [paperConfig, generationCount])

  const saveActivePaper = useCallback(() => {
    if (!activePaper) return
    setSavedPapers((prev) => {
      const exists = prev.some((p) => p.id === activePaper.id)
      if (exists) {
        return prev.map((p) => (p.id === activePaper.id ? activePaper : p))
      }
      return [activePaper, ...prev]
    })
    toast.success('Model paper saved to your local library.')
  }, [activePaper])

  const isActivePaperSaved = useMemo(
    () => Boolean(activePaper && savedPapers.some((p) => p.id === activePaper.id)),
    [activePaper, savedPapers],
  )

  const deleteSavedPaper = useCallback((paperId) => {
    setSavedPapers((prev) => prev.filter((p) => p.id !== paperId))
    toast.success('Paper removed from local library.')
  }, [])

  const viewPaper = useCallback((paper) => {
    setActivePaper(paper)
    setActiveView('preview')
  }, [])

  const startOnlineExam = useCallback((paper) => {
    const targetPaper = paper || activePaper
    if (!targetPaper) return
    const durationSec = Math.max(5 * 60, (Number(targetPaper.durationMinutes) || 180) * 60)
    setActivePaper(targetPaper)
    setAnswers({})
    setMarkedForReview({})
    setCurrentQuestionIndex(0)
    setTotalExamSeconds(durationSec)
    setRemainingSeconds(durationSec)
    setExamStarted(false)
    setExamPaused(false)
    warned15Ref.current = false
    warned5Ref.current = false
    setActiveView('exam')
  }, [activePaper])

  const updateAnswer = useCallback((questionId, text) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: text,
    }))
  }, [])

  const clearAnswer = useCallback((questionId) => {
    setAnswers((prev) => {
      const next = { ...prev }
      delete next[questionId]
      return next
    })
  }, [])

  const toggleMarkForReview = useCallback((questionId) => {
    setMarkedForReview((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }))
  }, [])

  const submitExamination = useCallback(() => {
    if (!activePaper) return
    const elapsed = Math.max(60, totalExamSeconds - remainingSeconds)
    const evaluation = buildDemoEvaluationForAttempt(activePaper, answers, elapsed)

    setEvaluationsById((prev) => ({
      ...prev,
      [evaluation.attemptId]: evaluation,
    }))
    setActiveResultId(evaluation.attemptId)
    setExamStarted(false)
    setExamPaused(false)

    // Update paper stats in savedPapers (auto-save attempt status if present or add it)
    const today = new Date().toISOString().split('T')[0]
    setSavedPapers((prev) => {
      const exists = prev.some((p) => p.id === activePaper.id)
      const updatedFields = {
        status: 'Attempted',
        lastAttemptedDate: today,
        lastAttemptId: evaluation.attemptId,
      }
      if (!exists) {
        return [
          {
            ...activePaper,
            ...updatedFields,
            attemptCount: 1,
            bestScore: evaluation.marksObtained,
          },
          ...prev,
        ]
      }
      return prev.map((p) => {
        if (p.id !== activePaper.id) return p
        const nextBest =
          p.bestScore == null ? evaluation.marksObtained : Math.max(p.bestScore, evaluation.marksObtained)
        return {
          ...p,
          ...updatedFields,
          attemptCount: (p.attemptCount || 0) + 1,
          bestScore: nextBest,
        }
      })
    })

    setActiveView('results')
    toast.success('Examination submitted. Viewing Demo AI Evaluation.')
  }, [activePaper, answers, remainingSeconds, totalExamSeconds])

  const viewPaperResult = useCallback(
    (paper) => {
      const targetId = paper?.lastAttemptId
      if (targetId && evaluationsById[targetId]) {
        setActiveResultId(targetId)
      } else {
        setActiveResultId(MOCK_EXAM_EVALUATION.attemptId)
      }
      setActiveView('results')
    },
    [evaluationsById],
  )

  const handleDownloadPdfToast = useCallback(() => {
    toast.info('PDF export will be implemented in a future phase.')
  }, [])

  const activeEvaluation = evaluationsById[activeResultId] || MOCK_EXAM_EVALUATION
  const activePaperQuestions = useMemo(() => flattenPaperQuestions(activePaper), [activePaper])

  return {
    activeView,
    setActiveView,
    dashboardStats,
    insights: MOCK_EXAM_INSIGHTS,
    analysisData: MOCK_PAPER_ANALYSIS,

    // Upload state
    uploadedFiles,
    validUploadedFiles,
    readyUploadedCount,
    uploadErrors,
    addSelectedFiles,
    removeUploadedFile,
    loadSampleDemoFiles,

    // Config & generation
    paperConfig,
    setPaperConfig,
    configTotals,
    generateDemoPaper,

    // Papers
    activePaper,
    activePaperQuestions,
    savedPapers,
    isActivePaperSaved,
    saveActivePaper,
    deleteSavedPaper,
    viewPaper,
    startCreateWorkflow,
    handleDownloadPdfToast,

    // Online exam
    examStarted,
    setExamStarted,
    examPaused,
    setExamPaused,
    remainingSeconds,
    totalExamSeconds,
    currentQuestionIndex,
    setCurrentQuestionIndex,
    answers,
    markedForReview,
    updateAnswer,
    clearAnswer,
    toggleMarkForReview,
    startOnlineExam,
    submitExamination,

    // Results
    activeEvaluation,
    viewPaperResult,
  }
}
