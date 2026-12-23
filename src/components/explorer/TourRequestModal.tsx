import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, CheckCircle2, AlertCircle } from 'lucide-react'
import type { Apartment } from '../../types'
import { supabase, supabaseConfigured } from '../../lib/supabase'

type Status = 'idle' | 'submitting' | 'success' | 'error'

export function TourRequestModal({
  apartment,
  open,
  onClose,
}: {
  apartment: Apartment
  open: boolean
  onClose: () => void
}) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [preferredDate, setPreferredDate] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  function reset() {
    setName('')
    setEmail('')
    setPhone('')
    setPreferredDate('')
    setMessage('')
    setStatus('idle')
    setErrorMsg('')
  }

  function handleClose() {
    onClose()
    setTimeout(reset, 300)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!supabase) {
      setStatus('error')
      setErrorMsg('Booking isn\u2019t connected yet \u2014 ask the site owner to finish the Supabase setup.')
      return
    }
    setStatus('submitting')
    const { error } = await supabase.from('tour_requests').insert({
      apartment_slug: apartment.slug,
      apartment_name: apartment.name,
      name,
      email,
      phone: phone || null,
      preferred_date: preferredDate || null,
      message: message || null,
    })
    if (error) {
      setStatus('error')
      setErrorMsg(error.message)
      return
    }
    setStatus('success')
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
            onClick={handleClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-x-4 top-1/2 z-[61] mx-auto max-w-md -translate-y-1/2 rounded-2xl border border-white/10 bg-[#13151a] p-6 shadow-2xl sm:inset-x-auto"
            role="dialog"
            aria-modal="true"
          >
            <button
              onClick={handleClose}
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
              aria-label="Close"
            >
              <X size={16} />
            </button>

            {status === 'success' ? (
              <div className="flex flex-col items-center gap-3 py-6 text-center">
                <CheckCircle2 size={40} className="text-teal-300" />
                <p className="text-lg font-semibold text-white">Tour requested</p>
                <p className="text-sm text-white/60">
                  We'll reach out to {email || 'you'} shortly to confirm a time for {apartment.name}.
                </p>
                <button
                  onClick={handleClose}
                  className="mt-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-[#0b0c10]"
                  style={{ background: apartment.accentColor }}
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <p className="text-lg font-semibold text-white">Schedule a tour</p>
                  <p className="mt-0.5 text-sm text-white/50">{apartment.name} · {apartment.building}</p>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-white/60">Full name</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-white/30 focus:outline-none"
                    placeholder="Jane Doe"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-white/60">Email</label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-white/30 focus:outline-none"
                      placeholder="jane@email.com"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-white/60">Phone</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-white/30 focus:outline-none"
                      placeholder="Optional"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-white/60">Preferred date</label>
                  <input
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-white/30 focus:outline-none [color-scheme:dark]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-white/60">Message</label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={2}
                    className="resize-none rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-white/30 focus:outline-none"
                    placeholder="Anything else we should know?"
                  />
                </div>

                {status === 'error' && (
                  <div className="flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-2.5 text-xs text-red-300">
                    <AlertCircle size={14} className="mt-0.5 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {!supabaseConfigured && status !== 'error' && (
                  <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/10 p-2.5 text-xs text-amber-200">
                    <AlertCircle size={14} className="mt-0.5 shrink-0" />
                    <span>Booking isn't connected to a database yet. The form will show an error until Supabase is configured.</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="mt-1 w-full rounded-xl py-3 text-sm font-semibold text-[#0b0c10] transition-opacity hover:opacity-90 disabled:opacity-50"
                  style={{ background: apartment.accentColor }}
                >
                  {status === 'submitting' ? 'Sending\u2026' : 'Request tour'}
                </button>
              </form>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
