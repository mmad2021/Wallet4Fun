import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  AlertTriangle, ArrowLeft, BellRing, CalendarClock, Check, ChevronRight,
  Clock3, CreditCard, Droplets, Fingerprint, GraduationCap, HeartPulse,
  Landmark, Lightbulb, Plus, ReceiptText, Search, ShieldCheck, Tv, WalletCards, Wifi, X, Zap,
} from 'lucide-react'
import { buildTimeline, statusMessage, type DemoScenario, type WalletTransaction } from '../core/demoEngine'

type Props = { balance: number; scenario: DemoScenario; onClose: () => void; onComplete: (transaction: WalletTransaction) => void }
type Category = 'Electricity' | 'Internet' | 'Water' | 'TV' | 'Finance' | 'Insurance' | 'Education' | 'Government'
type Provider = { id: string; name: string; short: string; category: Category; fields: { label: string; placeholder: string; hint?: string }[]; posting: string; supportsInquiry: boolean }
type Step = 'hub' | 'providers' | 'details' | 'bill' | 'timing' | 'review' | 'success' | 'manage'

const providers: Provider[] = [
  { id: 'city-electric', name: 'City Electric', short: 'CE', category: 'Electricity', fields: [{ label: 'Meter number', placeholder: 'Enter 10-digit meter number', hint: 'Found on the top-right of your statement' }], posting: 'Usually posts instantly', supportsInquiry: true },
  { id: 'yangon-power', name: 'Yangon Power', short: 'YP', category: 'Electricity', fields: [{ label: 'Customer number', placeholder: 'Enter customer number' }, { label: 'Township code', placeholder: 'e.g. YGN-04' }], posting: 'Posts within 1 business day', supportsInquiry: true },
  { id: 'fiberlink', name: 'FiberLink Home', short: 'FL', category: 'Internet', fields: [{ label: 'Subscriber ID', placeholder: 'e.g. FL-804921' }], posting: 'Usually posts instantly', supportsInquiry: true },
  { id: 'mynet', name: 'MyNet Broadband', short: 'MN', category: 'Internet', fields: [{ label: 'Account phone', placeholder: '+95 9...' }], posting: 'Usually posts instantly', supportsInquiry: false },
  { id: 'city-water', name: 'City Water', short: 'CW', category: 'Water', fields: [{ label: 'Property account', placeholder: 'Enter property account' }], posting: 'Posts within 2 business days', supportsInquiry: true },
  { id: 'streamplus', name: 'StreamPlus TV', short: 'SP', category: 'TV', fields: [{ label: 'Smart card number', placeholder: 'Enter 12-digit card number' }], posting: 'Usually posts instantly', supportsInquiry: false },
  { id: 'bright-bank', name: 'Bright Bank Card', short: 'BB', category: 'Finance', fields: [{ label: 'Card number', placeholder: 'Last 12 digits' }, { label: 'Cardholder name', placeholder: 'As shown on card' }], posting: 'Posts within 2 business days', supportsInquiry: false },
  { id: 'care-insure', name: 'CareSure Insurance', short: 'CS', category: 'Insurance', fields: [{ label: 'Policy number', placeholder: 'Enter policy number' }, { label: 'Date of birth', placeholder: 'DD / MM / YYYY' }], posting: 'Posts within 1 business day', supportsInquiry: true },
  { id: 'unity-school', name: 'Unity Education', short: 'UE', category: 'Education', fields: [{ label: 'Student ID', placeholder: 'Enter student ID' }, { label: 'Academic term', placeholder: 'e.g. 2026 Term 2' }], posting: 'Posts within 1 business day', supportsInquiry: true },
  { id: 'city-services', name: 'City Services', short: 'CS', category: 'Government', fields: [{ label: 'Payment reference', placeholder: 'Enter reference number' }, { label: 'National ID', placeholder: 'Enter ID number' }], posting: 'Posts within 3 business days', supportsInquiry: false },
]

const categories: { name: Category; icon: typeof Lightbulb }[] = [
  { name: 'Electricity', icon: Lightbulb }, { name: 'Internet', icon: Wifi }, { name: 'Water', icon: Droplets }, { name: 'TV', icon: Tv },
  { name: 'Finance', icon: CreditCard }, { name: 'Insurance', icon: HeartPulse }, { name: 'Education', icon: GraduationCap }, { name: 'Government', icon: Landmark },
]

const money = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
const displayDate = (value: string) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(`${value}T00:00:00`))
const reference = () => `W4F-BP-${Math.floor(100000 + Math.random() * 900000)}`

function Header({ eyebrow, title, onBack, onClose }: { eyebrow: string; title: string; onBack?: () => void; onClose: () => void }) {
  return <header className="sheet-header bill-header"><button className="icon-button" onClick={onBack ?? onClose} aria-label={onBack ? 'Go back' : 'Bills home'}>{onBack ? <ArrowLeft /> : <ReceiptText />}</button><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div><button className="icon-button sheet-close" onClick={onClose} aria-label="Close bill payment"><X /></button></header>
}

function ProviderMark({ provider }: { provider: Provider }) { return <span className={`biller-mark category-${provider.category.toLowerCase()}`}>{provider.short}</span> }

export function BillPaymentJourney({ balance, scenario, onClose, onComplete }: Props) {
  const [step, setStep] = useState<Step>('hub')
  const [category, setCategory] = useState<Category | null>(null)
  const [provider, setProvider] = useState(providers[0])
  const [query, setQuery] = useState('')
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({})
  const [amount, setAmount] = useState('42.80')
  const [saveBiller, setSaveBiller] = useState(true)
  const [timing, setTiming] = useState<'now' | 'schedule' | 'autopay'>('now')
  const [scheduleDate, setScheduleDate] = useState('2026-08-23')
  const [autopayRule, setAutopayRule] = useState<'full' | 'fixed'>('full')
  const [reminder, setReminder] = useState(true)
  const [autopayActive, setAutopayActive] = useState(true)
  const numericAmount = Number(amount)
  const visibleProviders = useMemo(() => providers.filter((item) => (!category || item.category === category) && item.name.toLowerCase().includes(query.toLowerCase())), [category, query])
  const accountReady = provider.fields.every((field) => (fieldValues[field.label] ?? '').trim().length >= 3)
  const dueAmount = provider.supportsInquiry ? 42.8 : numericAmount
  const paymentDate = timing === 'now' ? 'Today' : timing === 'schedule' ? displayDate(scheduleDate) : 'On each due date'

  const chooseProvider = (next: Provider) => { setProvider(next); setFieldValues({}); setAmount(next.supportsInquiry ? '42.80' : ''); setStep('details') }
  const submit = () => {
    const status = timing === 'now' ? (scenario.offline ? 'pending' : scenario.outcome) : 'pending'
    onComplete({ id: crypto.randomUUID(), title: provider.name, detail: `Bill payment · ${timing === 'now' ? 'Just now' : timing === 'schedule' ? 'Scheduled' : 'Autopay enabled'}`, amount: -dueAmount, time: 'Today', kind: 'bills', status, reference: reference(), timeline: buildTimeline(status) })
    setStep('success')
  }

  const recent = providers.slice(0, 3)
  return <motion.div className="sheet-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
    <motion.section className="flow-sheet journey-sheet bill-journey" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 28, stiffness: 300 }} onMouseDown={(event) => event.stopPropagation()}><div className="sheet-handle" />
      <AnimatePresence mode="wait"><motion.div key={step} initial={{ opacity: 0, x: step === 'hub' ? 0 : 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }}>
        {step === 'hub' && <><Header eyebrow="Bills & utilities" title="What would you like to pay?" onClose={onClose} />
          <button className="bill-search" onClick={() => { setCategory(null); setStep('providers') }}><Search /><span>Search 60+ billers</span></button>
          <div className="bill-section-title"><span>Recent bills</span><button onClick={() => setStep('providers')}>View all</button></div>
          <div className="recent-bills">{recent.map((item, index) => <button key={item.id} onClick={() => chooseProvider(item)}><ProviderMark provider={item} /><span><strong>{item.name}</strong><small>{index === 0 ? '$42.80 due Aug 24' : index === 1 ? 'Paid last month' : 'Account •• 3902'}</small></span><ChevronRight /></button>)}</div>
          <div className="bill-section-title"><span>Browse categories</span></div>
          <div className="bill-categories">{categories.map(({ name, icon: Icon }) => <button key={name} onClick={() => { setCategory(name); setStep('providers') }}><span><Icon /></span><b>{name}</b></button>)}</div>
          <button className="manage-bills" onClick={() => setStep('manage')}><span><CalendarClock /></span><div><strong>Scheduled & automatic payments</strong><small>2 active payments</small></div><ChevronRight /></button>
        </>}

        {step === 'manage' && <><Header eyebrow="Payment plans" title="Upcoming bill payments" onBack={() => setStep('hub')} onClose={onClose} />
          <div className="plan-summary"><span><CalendarClock /></span><div><strong>2 payments coming up</strong><small>$108.80 expected this month</small></div></div>
          <span className="list-label">Scheduled once</span><div className="payment-plan"><div><ProviderMark provider={providers[2]} /><span><strong>FiberLink Home</strong><small>Aug 23, 2026</small></span><b>$66.00</b></div><div className="plan-actions"><button>Edit date</button><button>Cancel</button></div></div>
          <span className="list-label plan-label">Automatic payments</span><div className={`payment-plan ${autopayActive ? '' : 'paused'}`}><div><ProviderMark provider={providers[0]} /><span><strong>City Electric</strong><small>{autopayActive ? 'Full amount on due date' : 'Autopay paused'}</small></span><button className={autopayActive ? 'plan-toggle on' : 'plan-toggle'} onClick={() => setAutopayActive(!autopayActive)} aria-label={autopayActive ? 'Pause City Electric autopay' : 'Resume City Electric autopay'}><i /></button></div><div className="plan-meta"><span>Next payment</span><strong>Aug 24 · $42.80 estimated</strong></div><div className="plan-actions"><button>Change rule</button><button>Payment history</button></div></div>
          <div className="plan-help"><BellRing /><span>We notify you before every automatic payment. You can pause it before processing begins.</span></div>
          <button className="secondary-button" onClick={() => { setCategory(null); setStep('providers') }}><Plus />Add another biller</button>
        </>}

        {step === 'providers' && <><Header eyebrow={category ?? 'All billers'} title={category ? `${category} providers` : 'Find your biller'} onBack={() => setStep('hub')} onClose={onClose} />
          <div className="search-field"><Search /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by provider name" /></div>
          <div className="provider-filter"><button className={!category ? 'selected' : ''} onClick={() => setCategory(null)}>All</button>{categories.slice(0, 5).map(({ name }) => <button className={category === name ? 'selected' : ''} key={name} onClick={() => setCategory(name)}>{name}</button>)}</div>
          <span className="list-label">{visibleProviders.length} available providers</span><div className="provider-list">{visibleProviders.map((item) => <button key={item.id} onClick={() => chooseProvider(item)}><ProviderMark provider={item} /><span><strong>{item.name}</strong><small>{item.posting}</small></span><ChevronRight /></button>)}</div>
        </>}

        {step === 'details' && <><Header eyebrow={provider.category} title={`Link ${provider.name}`} onBack={() => setStep('providers')} onClose={onClose} />
          <div className="selected-biller"><ProviderMark provider={provider} /><div><strong>{provider.name}</strong><small>Verified Wallet4Fun biller</small></div><ShieldCheck /></div>
          <div className="biller-form">{provider.fields.map((field) => <label key={field.label}>{field.label}<input value={fieldValues[field.label] ?? ''} onChange={(event) => setFieldValues((values) => ({ ...values, [field.label]: event.target.value }))} placeholder={field.placeholder} />{field.hint && <small>{field.hint}</small>}</label>)}</div>
          <label className="save-biller"><button className={saveBiller ? 'on' : ''} onClick={() => setSaveBiller(!saveBiller)}><i /></button><span><strong>Save this biller</strong><small>Pay faster and get due-date reminders</small></span></label>
          <div className="privacy-note"><ShieldCheck /><span>Your account details are encrypted and only shared with {provider.name} to validate this bill.</span></div>
          <button className="primary-button" disabled={!accountReady} onClick={() => setStep('bill')}>{provider.supportsInquiry ? 'Find my bill' : 'Continue'} <ChevronRight /></button>
        </>}

        {step === 'bill' && <><Header eyebrow={provider.supportsInquiry ? 'Bill found' : 'Payment details'} title={provider.supportsInquiry ? 'Review amount due' : 'Enter payment amount'} onBack={() => setStep('details')} onClose={onClose} />
          {provider.supportsInquiry ? <div className="bill-due-card"><div><ProviderMark provider={provider} /><span><strong>{provider.name}</strong><small>Account ending 3902</small></span><span className="due-badge">Due soon</span></div><small>Current balance</small><b>{money(42.8)}</b><dl><div><dt>Due date</dt><dd>Aug 24, 2026</dd></div><div><dt>Billing period</dt><dd>Jul 15 - Aug 14</dd></div></dl></div> : <><div className="no-inquiry-note"><AlertTriangle /><span><strong>Amount is not available from this provider</strong><small>Check your latest statement and enter the exact amount.</small></span></div><label className="journey-label">Payment amount<div className="amount-input"><span>$</span><input autoFocus value={amount} inputMode="decimal" onChange={(event) => setAmount(event.target.value.replace(/[^0-9.]/g, ''))} placeholder="0.00" /></div></label></>}
          <div className="balance-hint"><WalletCards /><span>Wallet balance</span><strong>{money(balance)}</strong></div>
          <button className="primary-button" disabled={!dueAmount || dueAmount > balance} onClick={() => setStep('timing')}>Choose payment timing <ChevronRight /></button>
        </>}

        {step === 'timing' && <><Header eyebrow="Payment timing" title="When should we pay it?" onBack={() => setStep('bill')} onClose={onClose} />
          <div className="timing-options">
            <button className={timing === 'now' ? 'selected' : ''} onClick={() => setTiming('now')}><span><Zap /></span><div><strong>Pay now</strong><small>Submit to the biller immediately</small></div><i>{timing === 'now' && <Check />}</i></button>
            <button className={timing === 'schedule' ? 'selected' : ''} onClick={() => setTiming('schedule')}><span><CalendarClock /></span><div><strong>Schedule once</strong><small>Choose a future payment date</small></div><i>{timing === 'schedule' && <Check />}</i></button>
            <button className={timing === 'autopay' ? 'selected' : ''} onClick={() => setTiming('autopay')}><span><BellRing /></span><div><strong>Set up autopay</strong><small>Pay automatically every billing cycle</small></div><i>{timing === 'autopay' && <Check />}</i></button>
          </div>
          {timing === 'schedule' && <label className="journey-label">Payment date<input className="text-input" type="date" value={scheduleDate} onChange={(event) => setScheduleDate(event.target.value)} /></label>}
          {timing === 'autopay' && <div className="autopay-settings"><span className="list-label">Payment rule</span><div><button className={autopayRule === 'full' ? 'selected' : ''} onClick={() => setAutopayRule('full')}>Full amount due</button><button className={autopayRule === 'fixed' ? 'selected' : ''} onClick={() => setAutopayRule('fixed')}>Fixed amount</button></div><label><button className={reminder ? 'on' : ''} onClick={() => setReminder(!reminder)}><i /></button><span><strong>Reminder before payment</strong><small>Notify me 2 days before</small></span></label></div>}
          <button className="primary-button" onClick={() => setStep('review')}>Review payment <ChevronRight /></button>
        </>}

        {step === 'review' && <><Header eyebrow={timing === 'autopay' ? 'Autopay authorization' : 'Final review'} title={timing === 'now' ? 'Confirm bill payment' : timing === 'schedule' ? 'Confirm schedule' : 'Confirm autopay'} onBack={() => setStep('timing')} onClose={onClose} />
          <div className="bill-review-hero"><ProviderMark provider={provider} /><span><strong>{provider.name}</strong><small>Account ending 3902</small></span><b>{money(dueAmount)}</b></div>
          <dl className="quote-lines bill-review-lines"><div><dt>Payment date</dt><dd>{paymentDate}</dd></div><div><dt>Wallet fee</dt><dd>Free</dd></div><div><dt>Expected posting</dt><dd>{provider.posting.replace('Posts ', '').replace('Usually posts ', '')}</dd></div>{timing === 'autopay' && <div><dt>Autopay rule</dt><dd>{autopayRule === 'full' ? 'Full amount due' : money(dueAmount)}</dd></div>}<div><dt>Total</dt><dd>{money(dueAmount)}</dd></div></dl>
          {timing === 'autopay' && <div className="autopay-consent"><ShieldCheck /><span>Wallet4Fun will ask this biller for the amount due and debit your wallet on each due date. You can pause or cancel before processing.</span></div>}
          <button className="primary-button" onClick={submit}><Fingerprint />{timing === 'now' ? `Pay ${money(dueAmount)}` : timing === 'schedule' ? 'Schedule payment' : 'Authorize autopay'}</button>
        </>}

        {step === 'success' && <div className="bill-success"><motion.span className={`journey-outcome-icon ${timing === 'now' ? (scenario.offline ? 'pending' : scenario.outcome) : 'pending'}`} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>{timing === 'now' && !scenario.offline && scenario.outcome === 'completed' ? <Check /> : <Clock3 />}</motion.span><span className="eyebrow">{timing === 'now' ? (scenario.offline ? 'Pending' : scenario.outcome) : 'Ready'}</span><h2>{timing === 'now' ? (scenario.outcome === 'completed' && !scenario.offline ? 'Bill payment submitted' : 'Payment status updating') : timing === 'schedule' ? 'Payment scheduled' : 'Autopay is ready'}</h2><strong>{money(dueAmount)}</strong><p>{timing === 'now' ? (scenario.offline ? 'Do not retry. We will update your activity when the biller responds.' : statusMessage(scenario.outcome)) : timing === 'schedule' ? `We will pay ${provider.name} on ${displayDate(scheduleDate)} and notify you.` : `We will pay ${provider.name} on each due date and notify you first.`}</p><div className="success-details"><span><ProviderMark provider={provider} /><b>{provider.name}</b></span><span><Clock3 /><b>{provider.posting}</b></span></div><button className="primary-button" onClick={onClose}>Done</button><button className="secondary-button" onClick={() => setStep('hub')}>Pay another bill</button></div>}
      </motion.div></AnimatePresence>
    </motion.section>
  </motion.div>
}
