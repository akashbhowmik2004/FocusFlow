import ExamStudioDashboard from '@/features/exam-studio/components/ExamStudioDashboard'
import ExamStudioHeader from '@/features/exam-studio/components/ExamStudioHeader'
import ExamResultsView from '@/features/exam-studio/components/ExamResultsView'
import ModelPaperPreview from '@/features/exam-studio/components/ModelPaperPreview'
import OnlineExamMode from '@/features/exam-studio/components/OnlineExamMode'
import PaperAnalysisStep from '@/features/exam-studio/components/PaperAnalysisStep'
import PaperConfigStep from '@/features/exam-studio/components/PaperConfigStep'
import PaperUploadStep from '@/features/exam-studio/components/PaperUploadStep'
import SavedPapersView from '@/features/exam-studio/components/SavedPapersView'
import WorkflowStepper from '@/features/exam-studio/components/WorkflowStepper'
import { useExamStudio } from '@/features/exam-studio/hooks/useExamStudio'
import { MIN_RECOMMENDED_PAPERS } from '@/features/exam-studio/data/examStudioMockData'

const CREATION_STEPS = ['upload', 'analysis', 'configure', 'preview']

export default function ExamStudioPage() {
  const studio = useExamStudio()
  const isCreationStep = CREATION_STEPS.includes(studio.activeView)

  const canNavigateToStep = (stepId) => {
    if (stepId === 'upload') return true
    if (stepId === 'analysis' || stepId === 'configure') {
      return studio.readyUploadedCount >= MIN_RECOMMENDED_PAPERS || CREATION_STEPS.indexOf(studio.activeView) >= 1
    }
    if (stepId === 'preview') {
      return Boolean(studio.activePaper) && studio.activeView === 'preview'
    }
    return false
  }

  return (
    <div className="space-y-6 pb-8">
      <ExamStudioHeader
        activeView={studio.activeView}
        savedCount={studio.savedPapers.length}
        onNavigateView={studio.setActiveView}
        onCreateModelPaper={studio.startCreateWorkflow}
      />

      {isCreationStep && (
        <WorkflowStepper
          currentStep={studio.activeView}
          canNavigateToStep={canNavigateToStep}
          onSelectStep={studio.setActiveView}
        />
      )}

      {studio.activeView === 'dashboard' && (
        <ExamStudioDashboard
          stats={studio.dashboardStats}
          recentPapers={studio.savedPapers}
          insights={studio.insights}
          onStartNewAnalysis={studio.startCreateWorkflow}
          onViewPaper={studio.viewPaper}
          onAttemptOnline={studio.startOnlineExam}
          onDownloadPdf={studio.handleDownloadPdfToast}
          onReviewAttempt={studio.viewPaperResult}
          onDeletePaper={studio.deleteSavedPaper}
          onOpenSavedPapers={() => studio.setActiveView('saved')}
        />
      )}

      {studio.activeView === 'upload' && (
        <PaperUploadStep
          uploadedFiles={studio.uploadedFiles}
          validCount={studio.validUploadedFiles.length}
          readyCount={studio.readyUploadedCount}
          uploadErrors={studio.uploadErrors}
          onAddFiles={studio.addSelectedFiles}
          onRemoveFile={studio.removeUploadedFile}
          onLoadSampleFiles={studio.loadSampleDemoFiles}
          onContinue={() => studio.setActiveView('analysis')}
          onBackToDashboard={() => studio.setActiveView('dashboard')}
        />
      )}

      {studio.activeView === 'analysis' && (
        <PaperAnalysisStep
          analysisData={studio.analysisData}
          selectedFileCount={studio.readyUploadedCount}
          onBack={() => studio.setActiveView('upload')}
          onContinue={() => studio.setActiveView('configure')}
        />
      )}

      {studio.activeView === 'configure' && (
        <PaperConfigStep
          config={studio.paperConfig}
          totals={studio.configTotals}
          onChangeConfig={studio.setPaperConfig}
          onBack={() => studio.setActiveView('analysis')}
          onGenerate={studio.generateDemoPaper}
        />
      )}

      {studio.activeView === 'preview' && (
        <ModelPaperPreview
          paper={studio.activePaper}
          isSaved={studio.isActivePaperSaved}
          onSavePaper={studio.saveActivePaper}
          onDownloadPdf={studio.handleDownloadPdfToast}
          onAttemptOnline={studio.startOnlineExam}
          onGenerateAnother={() => studio.setActiveView('configure')}
          onBackToConfig={() => studio.setActiveView('configure')}
        />
      )}

      {studio.activeView === 'exam' && (
        <OnlineExamMode
          paper={studio.activePaper}
          questions={studio.activePaperQuestions}
          examStarted={studio.examStarted}
          onStartExam={() => studio.setExamStarted(true)}
          examPaused={studio.examPaused}
          onTogglePause={() => studio.setExamPaused((p) => !p)}
          remainingSeconds={studio.remainingSeconds}
          currentQuestionIndex={studio.currentQuestionIndex}
          onSelectQuestion={studio.setCurrentQuestionIndex}
          answers={studio.answers}
          markedForReview={studio.markedForReview}
          onUpdateAnswer={studio.updateAnswer}
          onClearAnswer={studio.clearAnswer}
          onToggleMarkForReview={studio.toggleMarkForReview}
          onSubmitExam={studio.submitExamination}
          onExitExam={() => {
            studio.setExamStarted(false)
            studio.setExamPaused(false)
            studio.setActiveView('preview')
          }}
        />
      )}

      {studio.activeView === 'results' && (
        <ExamResultsView
          evaluation={studio.activeEvaluation}
          onRetakeExam={() => studio.startOnlineExam(studio.activePaper)}
          onBackToDashboard={() => studio.setActiveView('dashboard')}
          onGenerateAnother={() => studio.setActiveView('configure')}
        />
      )}

      {studio.activeView === 'saved' && (
        <SavedPapersView
          papers={studio.savedPapers}
          onViewPaper={studio.viewPaper}
          onAttemptPaper={studio.startOnlineExam}
          onReviewAttempt={studio.viewPaperResult}
          onDownloadPdf={studio.handleDownloadPdfToast}
          onDeletePaper={studio.deleteSavedPaper}
          onCreateNew={studio.startCreateWorkflow}
        />
      )}
    </div>
  )
}
