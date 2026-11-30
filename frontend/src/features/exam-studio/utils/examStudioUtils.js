import {
  MAX_PAPER_FILE_SIZE_BYTES,
  MOCK_ALTERNATE_PAPER_SETS,
  MOCK_EXAM_EVALUATION,
} from '../data/examStudioMockData'

export function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function validatePdfFile(file) {
  const name = file?.name || 'Untitled'
  const lower = name.toLowerCase()
  const isPdfExtension = lower.endsWith('.pdf')
  const isPdfMime = !file?.type || file.type === 'application/pdf'

  if (!isPdfExtension || !isPdfMime) {
    return {
      valid: false,
      error: 'Unsupported format. Please select a valid PDF (.pdf) file.',
    }
  }

  if (file.size > MAX_PAPER_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'File exceeds the 25 MB frontend guideline limit.',
    }
  }

  return { valid: true, error: null }
}

export function countWords(text) {
  if (!text || typeof text !== 'string') return 0
  const trimmed = text.trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).length
}

export function formatCountdownTime(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds || 0))
  const hours = Math.floor(safe / 3600)
  const minutes = Math.floor((safe % 3600) / 60)
  const seconds = safe % 60
  const pad = (n) => String(n).padStart(2, '0')
  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
  }
  return `${pad(minutes)}:${pad(seconds)}`
}

export function calculateSectionTotalMarks(section) {
  const marks = Number(section?.marksPerQuestion) || 0
  const count = Number(section?.questionCount) || 0
  return marks * count
}

export function calculateConfigTotals(sections = []) {
  return sections.reduce(
    (acc, sec) => {
      const count = Math.max(0, Number(sec.questionCount) || 0)
      const marks = calculateSectionTotalMarks(sec)
      return {
        totalQuestions: acc.totalQuestions + count,
        totalMarks: acc.totalMarks + marks,
      }
    },
    { totalQuestions: 0, totalMarks: 0 },
  )
}

export function flattenPaperQuestions(paper) {
  if (!paper?.sections) return []
  return paper.sections.flatMap((sec) =>
    (sec.questions || []).map((q) => ({
      ...q,
      sectionTitle: sec.title,
    })),
  )
}

const QUESTION_TEMPLATES = {
  'Short Answer': [
    (topic) => `Define the core principle behind ${topic} and give one concise application.`,
    (topic) => `Distinguish between the two primary approaches used in ${topic}.`,
    (topic) => `State two key constraints or assumptions required for ${topic}.`,
    (topic) => `Briefly explain why ${topic} is critical in real-world system design.`,
  ],
  'Medium Answer': [
    (topic) => `Illustrate ${topic} with a worked step-by-step example and state intermediate results.`,
    (topic) => `Compare performance trade-offs and edge cases in ${topic}.`,
    (topic) => `Analyze a common failure mode in ${topic} and explain how to resolve it.`,
  ],
  'Long Answer': [
    (topic) =>
      `Provide a comprehensive architectural and formal analysis of ${topic}. Include definitions, a concrete scenario, step-by-step execution, and trade-offs.`,
    (topic) =>
      `Design an end-to-end solution applying ${topic}. Justify every design choice, evaluate edge cases, and discuss complexity or overhead.`,
  ],
  MCQ: [
    (topic) => `Which statement accurately characterizes ${topic} under standard operating constraints?`,
  ],
  Numerical: [
    (topic) => `Solve the following quantitative problem on ${topic} showing all intermediate calculation steps.`,
  ],
  'Problem Solving': [
    (topic) => `Formulate and solve a realistic engineering scenario involving ${topic}.`,
  ],
}

const DEMO_TOPICS_BY_DIFFICULTY = [
  'Normalization & Functional Dependencies',
  'SQL Queries & Relational Algebra',
  'Transaction Management & Concurrency',
  'ER Model & Schema Design',
  'Indexing & B+ Trees',
  'Query Optimization & Recovery',
  'Deadlock Prevention & Detection',
  'Lossless Join Decomposition',
]

export function buildDemoPaperFromConfig(config, variantIndex = 0) {
  const { totalMarks, totalQuestions } = calculateConfigTotals(config.sections)
  const today = new Date().toISOString().split('T')[0]

  // If variantIndex > 0 and alternate mock sets exist, incorporate rich curated questions when sections match,
  // while strictly honoring the user's configured sections, marksPerQuestion, and questionCount!
  const alternateSet = MOCK_ALTERNATE_PAPER_SETS[variantIndex % MOCK_ALTERNATE_PAPER_SETS.length]
  const poolQuestions = alternateSet ? alternateSet.sections.flatMap((s) => s.questions) : []

  let runningNumber = 1
  const sections = (config.sections || []).map((sec, sIdx) => {
    const count = Math.max(1, Number(sec.questionCount) || 1)
    const marksPerQ = Math.max(1, Number(sec.marksPerQuestion) || 1)
    const templates = QUESTION_TEMPLATES[sec.questionType] || QUESTION_TEMPLATES['Short Answer']
    const questions = []

    for (let i = 0; i < count; i++) {
      const topic = DEMO_TOPICS_BY_DIFFICULTY[(runningNumber + variantIndex + i) % DEMO_TOPICS_BY_DIFFICULTY.length]
      const matchingCurated = poolQuestions[(runningNumber + i + sIdx) % Math.max(1, poolQuestions.length)]
      const templateFn = templates[(i + variantIndex) % templates.length]
      const useCurated = variantIndex > 0 && matchingCurated && i < 2

      questions.push({
        id: `gen-q-${Date.now()}-${sIdx}-${i}`,
        number: runningNumber,
        section: sec.name,
        topic: useCurated ? matchingCurated.topic : topic,
        marks: marksPerQ,
        suggestedMinutes: Math.max(2, Math.round((marksPerQ / Math.max(1, totalMarks)) * (config.durationMinutes || 180))),
        text: useCurated ? matchingCurated.text : templateFn(topic),
      })
      runningNumber += 1
    }

    return {
      id: sec.id || `gen-sec-${sIdx}`,
      title: sec.name,
      instructions: sec.instructions || `Answer questions in ${sec.name}. (${marksPerQ} marks each)`,
      questions,
    }
  })

  const suffix = variantIndex > 0 ? ` — Variant ${variantIndex + 1}` : ''

  return {
    id: `paper-demo-${Date.now()}`,
    subject: config.subject || 'Database Management Systems (CS302)',
    title: `${config.paperTitle || 'Generated Demo Model Paper'}${suffix}`,
    generatedDate: today,
    totalMarks,
    durationMinutes: Number(config.durationMinutes) || 180,
    questionCount: totalQuestions,
    status: 'Ready',
    attemptCount: 0,
    bestScore: null,
    lastAttemptedDate: null,
    lastAttemptId: null,
    isDemo: true,
    allowPause: config.allowPauseInExam ?? true,
    difficulty: config.difficulty,
    topicCoverage: config.topicCoverage,
    examFormat: config.examFormat,
    instructions: [
      'Answer questions according to the instructions in each section.',
      'Marks are indicated against each question.',
      'Maintain appropriate answer structure.',
      `Attempt the questions within the allocated duration (${config.durationMinutes || 180} minutes).`,
    ],
    sections,
  }
}

export function buildDemoEvaluationForAttempt(paper, answersMap = {}, elapsedSeconds = 0) {
  const questions = flattenPaperQuestions(paper)
  if (questions.length === 0) {
    return MOCK_EXAM_EVALUATION
  }

  const totalMarks = questions.reduce((sum, q) => sum + (Number(q.marks) || 0), 0)
  let marksObtained = 0

  const questionReviews = questions.map((q, idx) => {
    const rawAnswer = (answersMap[q.id] || '').trim()
    const words = countWords(rawAnswer)
    const maxMarks = Number(q.marks) || 2

    // Demo deterministic scoring based on answer presence & length for realistic prototype feedback
    let ratio = 0
    let confidence = 'Low'
    let confidenceReason = 'Low confidence — unanswered or very brief response.'
    if (words >= 35) {
      ratio = 0.85
      confidence = 'High'
      confidenceReason = 'High rubric alignment confidence — detailed structured response.'
    } else if (words >= 12) {
      ratio = 0.7
      confidence = 'Medium'
      confidenceReason = 'Medium confidence — core concept present, could benefit from deeper examples.'
    } else if (words > 0) {
      ratio = 0.45
      confidence = 'Low'
      confidenceReason = 'Low confidence — brief answer; missing supporting explanation.'
    }

    const awarded = Math.round(maxMarks * ratio * 2) / 2
    marksObtained += awarded

    const criteria =
      maxMarks >= 8
        ? [
            {
              criterion: 'Definition',
              maxMarks: 2,
              awardedMarks: words > 0 ? Math.min(2, Math.round(2 * ratio * 2) / 2) : 0,
              feedback: words > 0 ? 'Key terminology identified.' : 'No response submitted.',
            },
            {
              criterion: 'Explanation',
              maxMarks: Math.max(2, Math.round(maxMarks * 0.3)),
              awardedMarks: words > 0 ? Math.round(Math.max(2, Math.round(maxMarks * 0.3)) * ratio * 2) / 2 : 0,
              feedback: words >= 25 ? 'Logical flow across core mechanisms.' : 'Expand on underlying steps and rationale.',
            },
            {
              criterion: 'Examples',
              maxMarks: Math.max(2, Math.round(maxMarks * 0.25)),
              awardedMarks: words >= 35 ? Math.round(Math.max(2, Math.round(maxMarks * 0.25)) * 0.75 * 2) / 2 : 0,
              feedback: words >= 35 ? 'Example provided; add edge-case verification.' : 'Include a concrete worked example.',
            },
            {
              criterion: 'Accuracy & Presentation',
              maxMarks: Math.max(1, maxMarks - 2 - Math.max(2, Math.round(maxMarks * 0.3)) - Math.max(2, Math.round(maxMarks * 0.25))),
              awardedMarks: words > 0 ? Math.round(Math.max(1, maxMarks - 2 - Math.max(2, Math.round(maxMarks * 0.3)) - Math.max(2, Math.round(maxMarks * 0.25))) * ratio * 2) / 2 : 0,
              feedback: words > 0 ? 'Readable formatting.' : 'Unattempted question.',
            },
          ]
        : [
            {
              criterion: 'Conceptual Accuracy',
              maxMarks: Math.max(1, Math.ceil(maxMarks * 0.6)),
              awardedMarks: Math.round(Math.max(1, Math.ceil(maxMarks * 0.6)) * ratio * 2) / 2,
              feedback: words > 0 ? 'Addresses the prompt directly.' : 'No answer provided.',
            },
            {
              criterion: 'Clarity & Precision',
              maxMarks: Math.max(1, maxMarks - Math.ceil(maxMarks * 0.6)),
              awardedMarks: Math.round(Math.max(1, maxMarks - Math.ceil(maxMarks * 0.6)) * ratio * 2) / 2,
              feedback: words >= 12 ? 'Concise and well-structured.' : 'Add more precise technical framing.',
            },
          ]

    return {
      questionId: q.id,
      questionNumber: q.number || idx + 1,
      section: q.sectionTitle || q.section,
      topic: q.topic || 'General Syllabus',
      questionText: q.text,
      submittedAnswer: rawAnswer || '(No answer submitted)',
      marksAwarded: awarded,
      maxMarks,
      confidence,
      confidenceReason,
      criteria,
      feedback:
        words === 0
          ? 'This question was left unanswered during the demo examination.'
          : words >= 30
          ? 'Good structured attempt covering the key principles. Adding a brief verification step or diagram description would make it complete.'
          : 'Relevant starting points, but a longer explanation with a concrete example is recommended for full credit.',
      suggestedStructure:
        maxMarks >= 8
          ? '1. Clear definition → 2. Step-by-step mechanism → 3. Concrete example or diagram → 4. Edge-case summary.'
          : '1. Direct definition → 2. Key distinction or short example.',
      missingConcepts:
        words >= 35
          ? ['Explicit boundary-case verification']
          : ['Worked example', 'Formal theorem or rule statement'],
    }
  })

  const roundedObtained = Math.round(marksObtained * 2) / 2
  const percentage = totalMarks > 0 ? Math.round((roundedObtained / totalMarks) * 100) : 0
  const mins = Math.max(1, Math.round(elapsedSeconds / 60))
  const hours = Math.floor(mins / 60)
  const remMins = mins % 60
  const timeTakenLabel = hours > 0 ? `${hours}h ${remMins}m` : `${mins}m`

  const gradeCategory =
    percentage >= 85
      ? 'A · Distinction'
      : percentage >= 70
      ? 'B+ · Proficient Performance'
      : percentage >= 50
      ? 'B · Developing Mastery'
      : 'C · Needs Focused Revision'

  const answeredCount = questionReviews.filter((r) => r.submittedAnswer !== '(No answer submitted)').length
  const strongAreas = Array.from(
    new Set(questionReviews.filter((r) => r.marksAwarded / Math.max(1, r.maxMarks) >= 0.7).map((r) => r.topic)),
  )
  const weakAreas = Array.from(
    new Set(questionReviews.filter((r) => r.marksAwarded / Math.max(1, r.maxMarks) < 0.7).map((r) => r.topic)),
  )

  return {
    attemptId: `attempt-demo-${Date.now()}`,
    paperId: paper.id,
    paperTitle: paper.title,
    subject: paper.subject,
    badgeLabel: 'Demo AI Evaluation',
    disclaimer:
      'This evaluation is mock demonstration data for the frontend prototype. Real AI rubric grading will run after backend integration.',
    marksObtained: roundedObtained,
    totalMarks,
    percentage,
    gradeCategory,
    timeTakenLabel,
    submittedAt: new Date().toLocaleString(),
    summary: {
      overallPerformance: `Completed ${answeredCount} of ${questionReviews.length} questions in ${timeTakenLabel}. Demo evaluation reflects response completeness and topic structure.`,
      strongAreas: strongAreas.length > 0 ? strongAreas : ['Structured Terminology'],
      weakAreas: weakAreas.length > 0 ? weakAreas : ['None flagged in this demo attempt'],
      revisionTopics: weakAreas.length > 0 ? weakAreas.slice(0, 3) : ['Timed Long-Answer Structuring'],
    },
    examinerFeedback: {
      didWell: [
        'Attempted answers with clear academic framing and relevant vocabulary.',
        'Maintained consistent pacing across sections during the timed session.',
        'Good focus on core definitions where responses were provided.',
      ],
      missingConcepts: [
        'Some questions lacked worked examples or step-by-step traces.',
        answeredCount < questionReviews.length
          ? `${questionReviews.length - answeredCount} question(s) were left unanswered.`
          : 'Minor omissions in formal boundary conditions on long-answer items.',
      ],
      howToImprove: [
        'Use a 4-part structure (Definition, Mechanism, Example, Complexity/Trade-off) for 10+ mark questions.',
        'Revisit weak areas listed above before attempting the next model paper.',
      ],
    },
    questionReviews,
  }
}
