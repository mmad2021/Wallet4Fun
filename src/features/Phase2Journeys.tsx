import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { AlertTriangle, ArrowLeft, Camera, Check, ChevronRight, Clock3, Contact, Fingerprint, Image, QrCode, Search, Send, ShieldCheck, Sparkles, UserPlus, X, Zap } from 'lucide-react'
import { buildTimeline, statusMessage, type DemoScenario, type WalletTransaction } from '../core/demoEngine'

type JourneyProps = {
  balance: number
  scenario: DemoScenario
  onClose: () => void
  onComplete: (transaction: WalletTransaction) => void
}

const people = [
  { id: 'maya', name: 'Maya Chen', phone: '+95 ••• •• 8842', initials: 'MC', trusted: true },
  { id: 'aung', name: 'Aung Min', phone: '+95 ••• •• 1927', initials: 'AM', trusted: true },
  { id: 'nadi', name: 'Nadi Win', phone: '+95 ••• •• 4011', initials: 'NW', trusted: false },
]

const formatMoney = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
const reference = (prefix: string) => `W4F-${prefix}-${Math.floor(100000 + Math.random() * 900000)}`

function Outcome({ amount, scenario, onClose, subject }: { amount: number; scenario: DemoScenario; onClose: () => void; subject: 'Transfer' | 'Payment' }) {
  const status = scenario.offline ? 'pending' : scenario.outcome
  return <motion.div className="journey-outcome" initial={{ opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }}>
    <motion.span className={`journey-outcome-icon ${status}`} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>{status === 'completed' ? <Check /> : status === 'pending' ? <Clock3 /> : <AlertTriangle />}</motion.span>
    <span className="eyebrow">{status}</span><h2>{status === 'completed' ? `${subject} complete` : status === 'pending' ? 'We’re checking the result' : status === 'reversed' ? `${subject} reversed` : `${subject} not completed`}</h2>
    <strong>{formatMoney(amount)}</strong><p>{scenario.offline ? 'Your connection dropped after submission. Do not retry—the activity receipt will update safely.' : statusMessage(status)}</p>
    <button className="primary-button" onClick={onClose}>View wallet</button>
  </motion.div>
}

function JourneyHeader({ eyebrow, title, onBack, onClose }: { eyebrow: string; title: string; onBack?: () => void; onClose: () => void }) {
  return <header className="sheet-header"><button className="icon-button" onClick={onBack ?? onClose}>{onBack ? <ArrowLeft /> : <Send />}</button><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div><button className="icon-button sheet-close" onClick={onClose}><X /></button></header>
}

export function TransferJourney({ balance, scenario, onClose, onComplete }: JourneyProps) {
  const [step, setStep] = useState<'recipient' | 'amount' | 'review' | 'success'>('recipient')
  const [query, setQuery] = useState('')
  const [person, setPerson] = useState(people[0])
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const numericAmount = Number(amount)
  const fee = numericAmount >= 500 ? 1.25 : 0
  const overLimit = numericAmount > (scenario.tier === 'starter' ? 250 : 2000)
  const results = people.filter((item) => `${item.name} ${item.phone}`.toLowerCase().includes(query.toLowerCase()))

  const submit = () => {
    const status = scenario.offline ? 'pending' : scenario.outcome
    onComplete({ id: crypto.randomUUID(), title: person.name, detail: `Wallet transfer · Just now`, amount: -numericAmount, time: 'Today', kind: 'send', status, reference: reference('WT'), timeline: buildTimeline(status) })
    setStep('success')
  }

  return <motion.div className="sheet-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}><motion.section className="flow-sheet journey-sheet transfer-journey" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 28, stiffness: 300 }} onMouseDown={(event) => event.stopPropagation()}><div className="sheet-handle" />
    <AnimatePresence mode="wait">{step === 'success' ? <Outcome amount={numericAmount} scenario={scenario} onClose={onClose} subject="Transfer" /> : <motion.div key={step} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }}>
      {step === 'recipient' && <><JourneyHeader eyebrow="Wallet transfer" title="Who are you sending to?" onClose={onClose} /><div className="search-field"><Search /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name or phone number" /></div><div className="source-actions"><button><Contact />Contacts</button><button><QrCode />Scan QR</button><button><UserPlus />New person</button></div><span className="list-label">Recent recipients</span><div className="recipient-list">{results.map((item) => <button key={item.id} onClick={() => { setPerson(item); setStep('amount') }}><span className="recipient-avatar">{item.initials}</span><span><strong>{item.name}</strong><small>{item.phone}</small></span>{item.trusted && <ShieldCheck /> }<ChevronRight /></button>)}</div></>}
      {step === 'amount' && <><JourneyHeader eyebrow="Recipient resolved" title={`Send to ${person.name}`} onBack={() => setStep('recipient')} onClose={onClose} /><div className="resolved-person"><span className="recipient-avatar">{person.initials}</span><span><strong>{person.name}</strong><small>{person.phone} · Wallet4Fun verified</small></span><Check /></div><label className="journey-label">Amount<div className="amount-input"><span>$</span><input value={amount} inputMode="decimal" onChange={(event) => setAmount(event.target.value.replace(/[^0-9.]/g, ''))} placeholder="0.00" autoFocus /></div></label><div className="balance-hint"><span>Available</span><strong>{formatMoney(balance)}</strong></div><label className="journey-label">Note (optional)<input className="text-input" value={note} onChange={(event) => setNote(event.target.value)} placeholder="What’s this for?" maxLength={40} /></label>{overLimit && <div className="inline-error"><AlertTriangle />Your {scenario.tier} tier limit is {formatMoney(scenario.tier === 'starter' ? 250 : 2000)}.</div>}<button className="primary-button" disabled={!numericAmount || numericAmount + fee > balance || overLimit} onClick={() => setStep('review')}>Get transfer quote <ChevronRight /></button></>}
      {step === 'review' && <><JourneyHeader eyebrow="Quote valid for 04:58" title="Review transfer" onBack={() => setStep('amount')} onClose={onClose} />{!person.trusted && <div className="scam-warning"><AlertTriangle /><span><strong>First time sending to this person</strong><small>Wallet4Fun will never ask you to move money to keep it safe.</small></span></div>}<div className="transfer-summary"><span className="recipient-avatar">{person.initials}</span><strong>{person.name}</strong><small>{person.phone}</small><b>{formatMoney(numericAmount)}</b>{note && <em>“{note}”</em>}</div><dl className="quote-lines"><div><dt>Transfer amount</dt><dd>{formatMoney(numericAmount)}</dd></div><div><dt>Fee</dt><dd>{fee ? formatMoney(fee) : 'Free'}</dd></div><div><dt>Total debit</dt><dd>{formatMoney(numericAmount + fee)}</dd></div><div><dt>Arrival</dt><dd>Instantly</dd></div></dl>{scenario.risk === 'elevated' && <div className="risk-note"><Sparkles /><span><strong>Extra verification required</strong><small>This transfer is unusual for your account.</small></span></div>}<button className="primary-button" onClick={submit}><Fingerprint />{scenario.risk === 'elevated' ? 'Verify & send' : 'Confirm transfer'}</button></>}
    </motion.div>}</AnimatePresence>
  </motion.section></motion.div>
}

export function MerchantQrJourney({ balance, scenario, onClose, onComplete }: JourneyProps) {
  const [step, setStep] = useState<'permission' | 'scan' | 'merchant' | 'review' | 'success'>('permission')
  const [amount, setAmount] = useState('18.40')
  const [tip, setTip] = useState(0)
  const total = Number(amount) + tip
  const merchant = useMemo(() => ({ name: 'Moonlight Market', id: 'MM-20481', location: 'Downtown · Yangon', verified: true }), [])
  const submit = () => { const status = scenario.offline ? 'pending' : scenario.outcome; onComplete({ id: crypto.randomUUID(), title: merchant.name, detail: 'Merchant QR · Just now', amount: -total, time: 'Today', kind: 'qr', status, reference: reference('MP'), timeline: buildTimeline(status) }); setStep('success') }
  return <motion.div className="sheet-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}><motion.section className="flow-sheet journey-sheet qr-journey" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} onMouseDown={(event) => event.stopPropagation()}><div className="sheet-handle" />
    <AnimatePresence mode="wait">{step === 'success' ? <Outcome amount={total} scenario={scenario} onClose={onClose} subject="Payment" /> : <motion.div key={step} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      {step === 'permission' && <><JourneyHeader eyebrow="Merchant payment" title="Scan to pay safely" onClose={onClose} /><div className="permission-visual"><Camera /><i><QrCode /></i></div><h3>Allow camera access</h3><p className="journey-copy">Wallet4Fun uses the camera only while scanning a payment QR. Every merchant is verified before you pay.</p><button className="primary-button" onClick={() => setStep('scan')}>Allow camera</button><button className="secondary-button"><Image />Choose from photos</button></>}
      {step === 'scan' && <><JourneyHeader eyebrow="Camera active" title="Scan merchant QR" onBack={() => setStep('permission')} onClose={onClose} /><button className="scanner" onClick={() => setStep('merchant')}><span className="scan-corners"><i /><i /><i /><i /></span><motion.b animate={{ y: [0, 150, 0] }} transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }} /><small>Tap to simulate a valid EMV merchant QR</small></button><div className="scanner-hint"><ShieldCheck />Payment data is validated before merchant lookup</div></>}
      {step === 'merchant' && <><JourneyHeader eyebrow="Verified merchant" title="Payment details" onBack={() => setStep('scan')} onClose={onClose} /><div className="merchant-identity"><span>MM</span><div><strong>{merchant.name} <Check /></strong><small>{merchant.location}</small><em>Merchant ID {merchant.id}</em></div></div><label className="journey-label">Amount<div className="amount-input"><span>$</span><input value={amount} onChange={(event) => setAmount(event.target.value.replace(/[^0-9.]/g, ''))} inputMode="decimal" /></div></label><span className="list-label">Add a tip</span><div className="tip-options">{[0, 2, 3, 5].map((value) => <button className={tip === value ? 'selected' : ''} onClick={() => setTip(value)} key={value}>{value ? `+$${value}` : 'No tip'}</button>)}</div><div className="balance-hint"><span>Wallet balance</span><strong>{formatMoney(balance)}</strong></div><button className="primary-button" disabled={!Number(amount) || total > balance} onClick={() => setStep('review')}>Review payment <ChevronRight /></button></>}
      {step === 'review' && <><JourneyHeader eyebrow="Merchant-presented QR" title="Confirm payment" onBack={() => setStep('merchant')} onClose={onClose} /><div className="transfer-summary merchant-summary"><span className="recipient-avatar">MM</span><strong>{merchant.name}</strong><small>{merchant.location}</small><b>{formatMoney(total)}</b></div><dl className="quote-lines"><div><dt>Purchase</dt><dd>{formatMoney(Number(amount))}</dd></div><div><dt>Tip</dt><dd>{tip ? formatMoney(tip) : '—'}</dd></div><div><dt>Wallet fee</dt><dd>Free</dd></div><div><dt>Payment total</dt><dd>{formatMoney(total)}</dd></div></dl><div className="reward-callout"><Zap /><span><strong>Earn 18 FunPoints</strong><small>Automatically added after completion.</small></span></div><button className="primary-button" onClick={submit}><Fingerprint />Pay {formatMoney(total)}</button></>}
    </motion.div>}</AnimatePresence>
  </motion.section></motion.div>
}
