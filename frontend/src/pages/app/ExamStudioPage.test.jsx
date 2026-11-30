import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ExamStudioPage from './ExamStudioPage'

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
  },
}))

// Provide ResizeObserver stub for Recharts ResponsiveContainer in jsdom
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  globalThis.ResizeObserver = ResizeObserverStub
})

function renderStudio() {
  return render(
    <MemoryRouter>
      <ExamStudioPage />
    </MemoryRouter>,
  )
}

describe('AI Exam Studio UI workflow', () => {
  it('completes the full demo workflow from dashboard through evaluation', async () => {
    renderStudio()

    // 1. Dashboard visible
    expect(screen.getByRole('heading', { name: /AI Exam Studio/i })).toBeInTheDocument()
    expect(screen.getByText(/Previous Papers Uploaded/i)).toBeInTheDocument()
    expect(screen.getByText(/Recent Model Papers/i)).toBeInTheDocument()

    // 2. Start creating a model paper
    fireEvent.click(screen.getByRole('button', { name: /Start New Analysis/i }))
    expect(screen.getByText(/Step 1 · Upload Previous Papers/i)).toBeInTheDocument()

    // 3. Upload 1 PDF and verify minimum-paper warning, then upload a 2nd PDF and remove 1
    const fileInput = screen.getByLabelText(/Upload previous-year question paper PDFs/i)
    const pdf1 = new File(['%PDF-1.4 sample 1'], 'exam_2023.pdf', { type: 'application/pdf' })
    const pdf2 = new File(['%PDF-1.4 sample 2'], 'exam_2024.pdf', { type: 'application/pdf' })

    fireEvent.change(fileInput, { target: { files: [pdf1] } })
    expect(screen.getByText(/Too few papers selected/i)).toBeInTheDocument()

    fireEvent.change(fileInput, { target: { files: [pdf2] } })
    await waitFor(() => {
      expect(screen.getByText(/Ready to continue \(2 PDFs queued locally\)/i)).toBeInTheDocument()
    })

    // Remove one file and confirm warning reappears, then load sample PDFs
    fireEvent.click(screen.getByRole('button', { name: /Remove exam_2023\.pdf/i }))
    expect(screen.getByText(/Too few papers selected/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Load 3 Sample PDFs \(Demo\)/i }))
    expect(screen.getByText(/Ready to continue \(3 PDFs queued locally\)/i)).toBeInTheDocument()

    // 4. Continue to Paper Analysis (Demo Analysis)
    fireEvent.click(screen.getByRole('button', { name: /Continue to Paper Analysis/i }))
    expect(screen.getByText('Demo Analysis')).toBeInTheDocument()
    expect(screen.getByText(/These insights are demonstration data for the current UI prototype/i)).toBeInTheDocument()

    // 5. Continue to Paper Configuration
    fireEvent.click(screen.getByRole('button', { name: /Continue to Paper Configuration/i }))
    expect(screen.getByRole('heading', { name: /Configure Model Paper/i })).toBeInTheDocument()
    expect(screen.getByText('70 marks')).toBeInTheDocument()

    // 6. Generate Demo Model Paper & Preview
    fireEvent.click(screen.getByRole('button', { name: /Generate Model Paper/i }))
    expect(screen.getAllByText('Demo Model Paper').length).toBeGreaterThan(0)
    expect(screen.getByText('General Instructions')).toBeInTheDocument()

    // 7. Save paper & check Saved Papers view
    fireEvent.click(screen.getByRole('button', { name: /Save Paper/i }))
    fireEvent.click(screen.getByRole('tab', { name: /Saved Papers/i }))
    expect(screen.getByRole('heading', { name: /Saved Model Papers/i })).toBeInTheDocument()

    // 8. Attempt online from Saved Papers
    const attemptButtons = screen.getAllByRole('button', { name: /Attempt Online|Attempt Again/i })
    fireEvent.click(attemptButtons[0])
    expect(screen.getByText(/Online Exam Mode \(Demo\)/i)).toBeInTheDocument()

    // Start exam, type an answer, verify word count, mark for review, navigate to next question
    fireEvent.click(screen.getAllByRole('button', { name: /Start Examination/i })[0])
    const editor = screen.getByLabelText(/Your Descriptive Answer/i)
    fireEvent.change(editor, {
      target: {
        value: 'A weak entity depends on an owner entity and lacks a primary key of its own.',
      },
    })
    expect(screen.getByText(/16 words/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Mark for Review' }))
    expect(screen.getByRole('button', { name: 'Marked for Review' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Next Question/i }))
    expect(screen.getByText(/Question 2 of/i)).toBeInTheDocument()

    // 9. Submit examination & review confirmation dialog
    fireEvent.click(screen.getAllByRole('button', { name: /Submit Examination/i })[0])
    expect(screen.getByText(/Confirm Examination Submission/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Confirm Submission/i }))

    // 10. Demo AI Evaluation Results
    expect(screen.getByText('Demo AI Evaluation')).toBeInTheDocument()
    expect(screen.getByText('What you did well')).toBeInTheDocument()
    expect(screen.getByText('Missing concepts')).toBeInTheDocument()
    expect(screen.getByText('How to improve')).toBeInTheDocument()
    expect(screen.getByText('Per-Question Criterion Review')).toBeInTheDocument()

    // 11. Generate Another Paper transitions back to configuration
    fireEvent.click(screen.getByRole('button', { name: /Generate Another Paper/i }))
    expect(screen.getByRole('heading', { name: /Configure Model Paper/i })).toBeInTheDocument()
  })
})
