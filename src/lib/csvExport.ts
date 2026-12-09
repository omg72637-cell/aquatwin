import type {
  Building,
  Campus,
  ScenarioResult,
  WaterConfiguration,
} from '../features/aquatwin/types/aquatwin'

function escapeCsvCell(value: string | number | boolean): string {
  const raw = String(value)
  if (raw.includes(',') || raw.includes('"') || raw.includes('\n')) {
    return `"${raw.replace(/"/g, '""')}"`
  }
  return raw
}

export function buildImpactReportCsv(
  campus: Campus,
  waterConfig: WaterConfiguration,
  scenarios: readonly ScenarioResult[],
): string {
  const lines: string[] = []

  lines.push('AquaTwin Impact Report (Modelled Estimate - Not Measured Savings)')
  lines.push(`Campus,${escapeCsvCell(campus.name)}`)
  lines.push(`Location,${escapeCsvCell(campus.locationName)}`)
  lines.push(`Data Status,${campus.isSample ? 'SAMPLE DATA / SIMULATED' : 'USER EDITED / SIMULATED'}`)
  lines.push('')

  lines.push('Scenario Comparison (Annual)')
  lines.push(
    [
      'Scenario',
      'Annual Gross Runoff (L)',
      'Annual Collected Water (L)',
      'Annual Rainwater Used (L)',
      'Annual Greywater Reused (L)',
      'Annual Freshwater Offset (L)',
      'Annual Total Demand (L)',
      'Annual Non-Potable Demand (L)',
      'Annual Freshwater Demand (L)',
      'Annual Overflow (L)',
      'Ending Tank Storage (L)',
      'Freshwater Reduction (%)',
      'Non-Potable Coverage (%)',
    ].join(','),
  )

  for (const s of scenarios) {
    lines.push(
      [
        escapeCsvCell(s.scenarioName),
        Math.round(s.annualGrossRunoffLitres),
        Math.round(s.annualCollectedLitres),
        Math.round(s.annualRainwaterUsedLitres),
        Math.round(s.annualGreywaterReusedLitres),
        Math.round(s.annualFreshwaterOffsetLitres),
        Math.round(s.annualTotalDemandLitres),
        Math.round(s.annualNonPotableDemandLitres),
        Math.round(s.annualFreshwaterDemandLitres),
        Math.round(s.annualOverflowLitres),
        Math.round(s.endingStorageLitres),
        s.freshwaterReductionPct.toFixed(1),
        s.nonPotableCoveragePct.toFixed(1),
      ].join(','),
    )
  }

  lines.push('')
  lines.push('Water System Assumptions')
  lines.push(`Tank Capacity (L),${waterConfig.tankCapacityLitres}`)
  lines.push(`Initial Tank Level (L),${waterConfig.initialTankLevelLitres}`)
  lines.push(`Non-Potable Demand Share,${waterConfig.nonPotableDemandShare}`)
  lines.push(`Greywater Generation Share,${waterConfig.greywaterGenerationShare}`)
  lines.push(`Greywater Recovery Efficiency,${waterConfig.greywaterRecoveryEfficiency}`)
  lines.push(
    `Greywater Treatment Capacity (L/day),${waterConfig.greywaterTreatmentCapacityLPerDay}`,
  )

  lines.push('')
  lines.push('Building Assumptions')
  lines.push(
    [
      'Building',
      'Category',
      'Included',
      'Roof Area (m2)',
      'Runoff Coefficient',
      'Occupants',
      'Demand (L/person/day)',
      'Occupancy Factor',
    ].join(','),
  )

  campus.buildings.forEach((b: Building) => {
    lines.push(
      [
        escapeCsvCell(b.name),
        escapeCsvCell(b.category),
        b.included ? 'Yes' : 'No',
        b.roofAreaM2,
        b.runoffCoefficient,
        b.occupants,
        b.litresPerPersonPerDay,
        b.occupancyFactor,
      ].join(','),
    )
  })

  return lines.join('\n')
}

export function triggerCsvDownload(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
