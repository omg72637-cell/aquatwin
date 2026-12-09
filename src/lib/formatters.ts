export function formatLitresExact(litres: number): string {
  if (!Number.isFinite(litres)) return '0 L'
  return `${Math.round(litres).toLocaleString('en-US')} L`
}

export function formatVolume(litres: number): string {
  if (!Number.isFinite(litres)) return '0 L'
  const abs = Math.abs(litres)
  if (abs >= 1_000_000) {
    return `${(litres / 1_000_000).toFixed(2)} ML`
  }
  if (abs >= 10_000) {
    return `${(litres / 1_000).toFixed(1)} kL`
  }
  return `${Math.round(litres).toLocaleString('en-US')} L`
}

export function formatMm(mm: number): string {
  if (!Number.isFinite(mm)) return '0 mm'
  return `${mm.toFixed(mm % 1 === 0 ? 0 : 1)} mm`
}

export function formatAreaM2(areaM2: number): string {
  if (!Number.isFinite(areaM2)) return '0 m²'
  return `${Math.round(areaM2).toLocaleString('en-US')} m²`
}

export function formatPercent(pct: number): string {
  if (!Number.isFinite(pct)) return '0.0%'
  return `${pct.toFixed(1)}%`
}

export function formatTimestamp(isoString: string): string {
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return 'Unknown time'
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}
