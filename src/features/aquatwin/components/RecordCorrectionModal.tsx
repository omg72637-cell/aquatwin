import { X } from 'lucide-react'
import { useEffect, useId, useState, type FormEvent } from 'react'
import {
  calculateRecordPoints,
  validateRecordCorrection,
} from '../calculations/resourceControlEngine'
import type { ConsumptionRecord } from '../types/aquatwin'

interface RecordCorrectionModalProps {
  record: ConsumptionRecord | null
  onClose: () => void
  onSave: (recordId: string, correctedValue: number, reason: string) => void
}

export function RecordCorrectionModal({
  record,
  onClose,
  onSave,
}: RecordCorrectionModalProps) {
  const titleId = useId()
  const valueInputId = useId()
  const reasonInputId = useId()

  const [valueInput, setValueInput] = useState('')
  const [reasonInput, setReasonInput] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!record) return
    setValueInput(String(record.consumptionValue))
    setReasonInput(record.correctionReason ?? '')
    setErrorMessage(null)
  }, [record])

  useEffect(() => {
    if (!record) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [record, onClose])

  if (!record) {
    return null
  }

  const parsedValue = Number(valueInput)
  const previewPoints =
    valueInput.trim() !== '' && Number.isFinite(parsedValue) && parsedValue >= 0
      ? calculateRecordPoints(parsedValue, record.targetConsumption)
      : null

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (valueInput.trim() === '') {
      setErrorMessage('Corrected consumption value is required.')
      return
    }
    const numeric = Number(valueInput)
    const validationError = validateRecordCorrection(numeric, reasonInput)
    if (validationError) {
      setErrorMessage(validationError)
      return
    }
    onSave(record.id, numeric, reasonInput.trim())
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-lg rounded-2xl border border-[#67BDE5]/45 bg-[#17303B] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#203D46] pb-3">
          <div>
            <p className="text-[11px] font-semibold tracking-widest text-[#67BDE5] uppercase">
              Record Audit Correction
            </p>
            <h3
              id={titleId}
              className="font-display text-lg font-bold text-[#F5F8F7]"
            >
              Correct {record.id} · {record.residentName} ({record.residentId})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close correction dialog"
            className="rounded-lg border border-[#203D46] bg-[#101E2D] p-1.5 text-[#A2B5B6] hover:text-[#F5F8F7]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <dl className="mt-4 grid grid-cols-3 gap-2.5 text-xs">
          <div className="rounded-xl border border-[#203D46] bg-[#101E2D]/70 p-2.5">
            <dt className="text-[#A2B5B6]">Original Value</dt>
            <dd className="mt-0.5 font-semibold text-[#F5F8F7]">
              {record.originalValue} {record.unit}
            </dd>
          </div>
          <div className="rounded-xl border border-[#203D46] bg-[#101E2D]/70 p-2.5">
            <dt className="text-[#A2B5B6]">Current Value</dt>
            <dd className="mt-0.5 font-semibold text-[#F2B95B]">
              {record.consumptionValue} {record.unit}
            </dd>
          </div>
          <div className="rounded-xl border border-[#203D46] bg-[#101E2D]/70 p-2.5">
            <dt className="text-[#A2B5B6]">Target</dt>
            <dd className="mt-0.5 font-semibold text-[#21B889]">
              {record.targetConsumption} {record.unit}
            </dd>
          </div>
        </dl>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label
              htmlFor={valueInputId}
              className="block text-xs font-semibold text-[#F5F8F7]"
            >
              Corrected Value ({record.unit})
            </label>
            <input
              id={valueInputId}
              type="number"
              min={0}
              step="any"
              value={valueInput}
              onChange={(e) => {
                setValueInput(e.target.value)
                setErrorMessage(null)
              }}
              className="mt-1.5 w-full rounded-xl border border-[#203D46] bg-[#101E2D] px-3 py-2 text-sm font-semibold text-[#F5F8F7] focus:border-[#67BDE5] focus:outline-none"
              autoFocus
            />
            {previewPoints !== null && (
              <p className="mt-1 text-xs text-[#A2B5B6]">
                Preview record score:{' '}
                <strong className="text-[#21B889]">{previewPoints} / 100</strong>
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={reasonInputId}
              className="block text-xs font-semibold text-[#F5F8F7]"
            >
              Correction Reason (required)
            </label>
            <textarea
              id={reasonInputId}
              rows={3}
              value={reasonInput}
              onChange={(e) => {
                setReasonInput(e.target.value)
                setErrorMessage(null)
              }}
              placeholder="e.g., Meter reading transcription error fixed from 180 L to 90 L"
              className="mt-1.5 w-full rounded-xl border border-[#203D46] bg-[#101E2D] px-3 py-2 text-sm text-[#F5F8F7] placeholder:text-[#A2B5B6]/60 focus:border-[#67BDE5] focus:outline-none"
            />
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="rounded-xl border border-red-400/40 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300"
            >
              {errorMessage}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#203D46] bg-[#101E2D] px-4 py-2 text-xs font-semibold text-[#A2B5B6] hover:text-[#F5F8F7]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#21B889] px-4 py-2 text-xs font-semibold text-[#101E2D] transition-opacity hover:opacity-90"
            >
              Save Correction
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
