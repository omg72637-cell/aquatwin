import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '../src/app/App'

describe('Latveria Resource Control UI Flow', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new Error('Offline test mode')),
    )
    localStorage.clear()
  })

  it('completes the R-104 180 L -> 90 L correction flow and resets demo data cleanly', () => {
    render(
      <MemoryRouter initialEntries={['/resource-control']}>
        <AppRoutes />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { name: 'LATVERIA RESOURCE CONTROL SYSTEM' }),
    ).toBeInTheDocument()

    // Initial state: Water total 466 L / 420 L target, 0 corrected records
    expect(screen.getByTestId('water-total-vs-target')).toHaveTextContent(
      '466 L / 420 L target',
    )
    expect(screen.getByTestId('corrected-count-indicator')).toHaveTextContent(
      '0 CORRECTED RECORDS',
    )
    expect(screen.getByTestId('leaderboard-row-R-104')).toHaveTextContent('#3')

    // Open Edit / Correct modal for REC-W-104
    fireEvent.click(screen.getByRole('button', { name: 'Edit/Correct REC-W-104' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    const valueInput = screen.getByLabelText(/Corrected Value/i) as HTMLInputElement
    const reasonInput = screen.getByLabelText(/Correction Reason/i) as HTMLTextAreaElement

    fireEvent.change(valueInput, { target: { value: '90' } })
    fireEvent.change(reasonInput, {
      target: { value: 'Corrected faulty meter reading from 180 L to 90 L' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save Correction' }))

    // Modal closes, telemetry updates immediately
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByTestId('water-total-vs-target')).toHaveTextContent(
      '376 L / 420 L target',
    )
    expect(screen.getByTestId('water-stability-value')).toHaveTextContent('100.0%')
    expect(screen.getByTestId('overall-sustainability-value')).toHaveTextContent(
      '100.0%',
    )
    expect(screen.getByTestId('corrected-count-indicator')).toHaveTextContent(
      '1 CORRECTED RECORD',
    )
    expect(screen.getByTestId('leaderboard-row-R-104')).toHaveTextContent('#1')
    expect(screen.getByTestId('leaderboard-row-R-104')).toHaveTextContent(
      '20.0 pts',
    )
    expect(screen.getByTestId('record-row-REC-W-104')).toHaveTextContent(
      'Original: 180 L → Corrected: 90 L',
    )
    expect(screen.getByTestId('record-row-REC-W-104')).toHaveTextContent(
      'CORRECTED',
    )
    expect(
      screen.getByText(/Corrected faulty meter reading from 180 L to 90 L/i),
    ).toBeInTheDocument()

    // Reset Demo Data restores original sample records
    fireEvent.click(screen.getByRole('button', { name: /Reset Demo Data/i }))
    expect(screen.getByTestId('water-total-vs-target')).toHaveTextContent(
      '466 L / 420 L target',
    )
    expect(screen.getByTestId('corrected-count-indicator')).toHaveTextContent(
      '0 CORRECTED RECORDS',
    )
    expect(screen.getByTestId('leaderboard-row-R-104')).toHaveTextContent('#3')
  })
})
