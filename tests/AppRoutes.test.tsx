import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '../src/app/App'

describe('AquaTwin navigation routes', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new Error('Offline test mode')),
    )
    localStorage.clear()
  })

  it.each([
    ['/dashboard', 'Campus Water Overview'],
    ['/campus', 'Campus Twin'],
    ['/water', 'Water Calculator'],
    ['/scenarios', 'Scenario Lab'],
    ['/report', 'Modelled Impact Report'],
    ['/resource-control', 'LATVERIA RESOURCE CONTROL SYSTEM'],
  ])('renders %s screen', (route, heading) => {
    render(
      <MemoryRouter initialEntries={[route]}>
        <AppRoutes />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument()
  })
})
