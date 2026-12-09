import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '../src/app/App'
import {
  DEFAULT_WATER_CONFIG,
  simulateAllScenarios,
} from '../src/features/aquatwin/calculations/scenarioEngine'
import sampleCampus from '../src/features/aquatwin/data/sampleCampus.json'
import sampleRainfall from '../src/features/aquatwin/data/sampleRainfall.json'
import type { Building, Campus, MonthlyRainfall } from '../src/features/aquatwin/types/aquatwin'
import { buildImpactReportCsv } from '../src/lib/csvExport'

describe('AquaTwin UI & Export Integration', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new Error('Offline test mode')),
    )
    localStorage.clear()
  })

  it('allows selecting a building and editing roof area in Campus Twin', async () => {
    render(
      <MemoryRouter initialEntries={['/campus']}>
        <AppRoutes />
      </MemoryRouter>,
    )

    const hostelBtn = screen.getByRole('button', {
      name: 'Select Student Hostel North',
    })
    fireEvent.click(hostelBtn)

    expect(
      screen.getByRole('heading', { name: 'Student Hostel North' }),
    ).toBeInTheDocument()

    const roofInput = screen.getByLabelText('Roof Area') as HTMLInputElement
    fireEvent.change(roofInput, { target: { value: '2500' } })
    expect(roofInput.value).toBe('2500')
  })

  it('expands formula explanations and recalculates in Water Calculator', () => {
    render(
      <MemoryRouter initialEntries={['/water']}>
        <AppRoutes />
      </MemoryRouter>,
    )

    const toggleBtn = screen.getByRole('button', {
      name: /How is this calculated\?/i,
    })
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(toggleBtn)
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(/grossRunoff \(L\) = rainfall/i)).toBeInTheDocument()

    const rainfallInput = screen.getByLabelText('Period Rainfall') as HTMLInputElement
    fireEvent.change(rainfallInput, { target: { value: '10' } })
    const roofInput = screen.getByLabelText('Roof Area') as HTMLInputElement
    fireEvent.change(roofInput, { target: { value: '100' } })
    const coeffInput = screen.getByLabelText('Runoff Coefficient') as HTMLInputElement
    fireEvent.change(coeffInput, { target: { value: '0.8' } })

    expect(screen.getAllByText('800 L').length).toBeGreaterThan(0)
  })

  it('resets Scenario Lab back to sample defaults', () => {
    render(
      <MemoryRouter initialEntries={['/scenarios']}>
        <AppRoutes />
      </MemoryRouter>,
    )

    const tankInput = screen.getByLabelText('Shared Tank Capacity') as HTMLInputElement
    fireEvent.change(tankInput, { target: { value: '400000' } })
    expect(tankInput.value).toBe('400000')

    const resetBtn = screen.getByRole('button', {
      name: /Reset to Sample Scenario/i,
    })
    fireEvent.click(resetBtn)
    expect(tankInput.value).toBe(String(DEFAULT_WATER_CONFIG.tankCapacityLitres))
  })

  it('generates valid CSV report with all three scenarios and assumptions', () => {
    const campus = sampleCampus as Campus
    const scenarios = simulateAllScenarios(
      campus.buildings as Building[],
      sampleRainfall as MonthlyRainfall[],
      DEFAULT_WATER_CONFIG,
    )

    const csv = buildImpactReportCsv(campus, DEFAULT_WATER_CONFIG, scenarios)
    expect(csv).toContain('Current System')
    expect(csv).toContain('Rainwater Harvesting')
    expect(csv).toContain('Rainwater + Greywater')
    expect(csv).toContain('Academic Block A')
    expect(csv).toContain('Not Measured Savings')
  })
})
