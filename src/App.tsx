import { useLayoutEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowDownLeft, ArrowLeft, ArrowUpRight, Bell, Check, ChevronRight,
  CircleDollarSign, CreditCard, Eye, EyeOff, FileText, Fingerprint,
  History, Home, Lightbulb, MoreHorizontal, Phone, QrCode, ReceiptText, ScanLine,
  Send, Settings2, ShieldCheck, Smartphone, UserRound, WalletCards, Wifi,
  X, Zap, Clock3, AlertTriangle, RotateCcw, Moon, Sun, Monitor, Snowflake, Store,
} from 'lucide-react'
import './App.css'
import { buildTimeline, defaultScenario, statusMessage, type ActionId, type DemoScenario, type TransactionStatus, type WalletTransaction as Transaction } from './core/demoEngine'
import { MerchantQrJourney, TransferJourney } from './features/Phase2Journeys'
import { BillPaymentJourney } from './features/BillPaymentJourney'
import { CashJourney } from './features/CashJourneys'
import { CardControls, type CardSettings } from './features/CardControls'
import { PartnerApp } from './features/PartnerApp'

type Tab = 'home' | 'activity' | 'cards' | 'profile'
type FlowStep = 'form' | 'review' | 'success'
type ThemePreference = 'light' | 'dark' | 'system'
const actionMeta: Record<ActionId, { label: string; helper: string; icon: typeof Send }> = {
  send: { label: 'Send money', helper: 'Transfer to any Wallet4Fun user', icon: Send },
  cashin: { label: 'Cash in', helper: 'Add money to your wallet', icon: ArrowDownLeft },
  cashout: { label: 'Cash out', helper: 'Withdraw through an agent', icon: ArrowUpRight },
  topup: { label: 'Mobile top up', helper: 'Instant airtime for any number', icon: Smartphone },
  bills: { label: 'Pay a bill', helper: 'Electricity, internet and more', icon: FileText },
  qr: { label: 'Scan to pay', helper: 'Pay a merchant securely', icon: ScanLine },
}

const initialTransactions: Transaction[] = [
  { id: 't1', title: 'Lotus Coffee', detail: 'Merchant payment · Today, 9:42 AM', amount: -8.5, time: 'Today', kind: 'qr', status: 'completed', reference: 'W4F-MP-814204', timeline: buildTimeline('completed', '9:42 AM') },
  { id: 't2', title: 'From Maya', detail: 'Wallet transfer · Yesterday', amount: 120, time: 'Yesterday', kind: 'cashin', status: 'completed', reference: 'W4F-CI-772810', timeline: buildTimeline('completed', 'Yesterday') },
  { id: 't3', title: 'City Electric', detail: 'Bill payment · Aug 15', amount: -42.8, time: 'Aug 15', kind: 'bills', status: 'completed', reference: 'W4F-BP-561092', timeline: buildTimeline('completed', 'Aug 15') },
  { id: 't4', title: 'Mobile top up', detail: '+95 9 777 123 456 · Aug 13', amount: -15, time: 'Aug 13', kind: 'topup', status: 'completed', reference: 'W4F-AT-438127', timeline: buildTimeline('completed', 'Aug 13') },
]

const money = (value: number) => new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', minimumFractionDigits: 2,
}).format(Math.abs(value))

function ActionIcon({ kind }: { kind: ActionId }) {
  const Icon = actionMeta[kind].icon
  return <span className={`transaction-icon ${kind}`}><Icon size={19} strokeWidth={2} /></span>
}

function TransactionRow({ transaction, onClick }: { transaction: Transaction; onClick: () => void }) {
  return (
    <motion.button className="transaction-row" onClick={onClick} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <ActionIcon kind={transaction.kind} />
      <div className="transaction-copy">
        <strong>{transaction.title}</strong>
        <span>{transaction.detail}</span>
      </div>
      <div className="transaction-value"><strong className={transaction.amount > 0 ? 'positive' : ''}>{transaction.amount > 0 ? '+' : '−'}{money(transaction.amount)}</strong>{transaction.status !== 'completed' && <small className={`status-${transaction.status}`}>{transaction.status}</small>}</div>
    </motion.button>
  )
}

function FlowSheet({ action, balance, onClose, onComplete, scenario }: {
  action: ActionId
  balance: number
  onClose: () => void
  onComplete: (transaction: Transaction) => void
  scenario: DemoScenario
}) {
  const [step, setStep] = useState<FlowStep>('form')
  const [amount, setAmount] = useState(action === 'qr' ? '12.50' : '')
  const [recipient, setRecipient] = useState(action === 'bills' ? 'City Electric' : action === 'qr' ? 'Moonlight Market' : '')
  const meta = actionMeta[action]
  const Icon = meta.icon
  const numericAmount = Number(amount)
  const isIncoming = action === 'cashin'
  const canContinue = numericAmount > 0 && (action === 'cashin' || action === 'cashout' || recipient.trim().length > 2)
  const descriptor = action === 'topup' ? 'Mobile number' : action === 'bills' ? 'Biller' : action === 'qr' ? 'Merchant' : 'Name or phone number'

  const finish = () => {
    const title = isIncoming ? 'Cash in' : action === 'cashout' ? 'Cash withdrawal' : recipient || meta.label
    const status = scenario.offline ? 'pending' : scenario.outcome
    const reference = `W4F-${action.toUpperCase().slice(0, 2)}-${Math.floor(100000 + Math.random() * 900000)}`
    onComplete({
      id: crypto.randomUUID(), title,
      detail: `${meta.label} · Just now`,
      amount: isIncoming ? numericAmount : -numericAmount,
      time: 'Today', kind: action, status, reference, timeline: buildTimeline(status),
    })
    setStep('success')
  }

  return (
    <motion.div className="sheet-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
      <motion.section className="flow-sheet" role="dialog" aria-modal="true" aria-label={meta.label}
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }} onMouseDown={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <AnimatePresence mode="wait">
          {step === 'success' ? (
            <motion.div className="success-state" key="success" initial={{ opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }}>
              <motion.div className="success-orbit" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: .08 }}>
                <Check size={38} strokeWidth={2.5} />
              </motion.div>
              <span className="eyebrow">{scenario.offline ? 'Connection interrupted' : scenario.outcome}</span>
              <h2>{scenario.offline || scenario.outcome === 'pending' ? 'We’re checking the result' : scenario.outcome === 'completed' ? (isIncoming ? 'Money added' : 'Payment successful') : scenario.outcome === 'reversed' ? 'Payment reversed' : 'Payment not completed'}</h2>
              <p>{scenario.offline ? 'Do not retry. Open the transaction in Activity to check its final status.' : statusMessage(scenario.outcome)}</p>
              <button className="primary-button" onClick={onClose}>Back to wallet</button>
            </motion.div>
          ) : (
            <motion.div key={step} initial={{ opacity: 0, x: step === 'review' ? 18 : -18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }}>
              <header className="sheet-header">
                {step === 'review' ? <button className="icon-button" onClick={() => setStep('form')}><ArrowLeft size={20} /></button> : <span className={`sheet-icon ${action}`}><Icon size={21} /></span>}
                <div><span className="eyebrow">{step === 'review' ? 'Confirm details' : 'Quick & secure'}</span><h2>{step === 'review' ? 'Review transaction' : meta.label}</h2></div>
                <button className="icon-button sheet-close" onClick={onClose}><X size={20} /></button>
              </header>

              {step === 'form' ? <div className="form-stack">
                {!['cashin', 'cashout'].includes(action) && <label>{descriptor}<input value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder={action === 'topup' ? '+95 9…' : `Enter ${descriptor.toLowerCase()}`} /></label>}
                <label>Amount<div className="amount-input"><span>$</span><input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ''))} placeholder="0.00" autoFocus={action !== 'qr'} /></div></label>
                <div className="balance-hint"><WalletCards size={16} /><span>Available balance</span><strong>{money(balance)}</strong></div>
                <div className="quick-amounts">{[10, 25, 50, 100].map((value) => <button key={value} onClick={() => setAmount(String(value))}>${value}</button>)}</div>
                <button className="primary-button" disabled={!canContinue} onClick={() => setStep('review')}>Continue <ChevronRight size={18} /></button>
              </div> : <div className="review-card">
                <div className="review-amount"><span>You {isIncoming ? 'add' : 'pay'}</span><strong>{money(numericAmount)}</strong></div>
                <div className="review-line"><span>{isIncoming ? 'Method' : descriptor}</span><strong>{recipient || 'Linked bank account'}</strong></div>
                <div className="review-line"><span>Fee</span><strong className="positive">Free</strong></div>
                <div className="secure-note"><ShieldCheck size={19} /><span>Protected with device authentication and transaction signing.</span></div>
                <button className="primary-button" onClick={finish}><Fingerprint size={19} /> Confirm securely</button>
              </div>}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>
    </motion.div>
  )
}

function ScenarioSheet({ scenario, onChange, onClose }: { scenario: DemoScenario; onChange: (value: DemoScenario) => void; onClose: () => void }) {
  const outcomes: TransactionStatus[] = ['completed', 'pending', 'declined', 'failed', 'reversed']
  return <motion.div className="sheet-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
    <motion.section className="flow-sheet" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 28, stiffness: 300 }} onMouseDown={(event) => event.stopPropagation()}>
      <div className="sheet-handle" /><header className="sheet-header"><span className="sheet-icon"><Settings2 /></span><div><span className="eyebrow">Reviewer tools</span><h2>Demo scenario</h2></div><button className="icon-button sheet-close" onClick={onClose}><X /></button></header>
      <div className="scenario-section"><label>Next transaction outcome</label><div className="scenario-options">{outcomes.map((outcome) => <button className={scenario.outcome === outcome ? 'selected' : ''} key={outcome} onClick={() => onChange({ ...scenario, outcome, offline: false })}>{outcome}</button>)}</div></div>
      <div className="scenario-section"><label>Customer context</label><div className="setting-toggle"><span><strong>Elevated risk</strong><small>Forces a stronger authorization cue</small></span><button className={scenario.risk === 'elevated' ? 'on' : ''} onClick={() => onChange({ ...scenario, risk: scenario.risk === 'normal' ? 'elevated' : 'normal' })}><i /></button></div><div className="setting-toggle"><span><strong>Connection drops after submission</strong><small>Returns an ambiguous pending result</small></span><button className={scenario.offline ? 'on' : ''} onClick={() => onChange({ ...scenario, offline: !scenario.offline })}><i /></button></div></div>
      <div className="demo-note"><AlertTriangle /><span>These controls only change simulated outcomes. Production status always comes from the transaction engine.</span></div>
      <button className="primary-button" onClick={onClose}>Use this scenario</button>
    </motion.section>
  </motion.div>
}

function ThemeSheet({ value, onChange, onClose }: { value: ThemePreference; onChange: (theme: ThemePreference) => void; onClose: () => void }) {
  const options: { id: ThemePreference; label: string; helper: string; icon: typeof Sun }[] = [
    { id: 'light', label: 'Light', helper: 'Bright and warm', icon: Sun },
    { id: 'dark', label: 'Dark', helper: 'Comfortable in low light', icon: Moon },
    { id: 'system', label: 'Use device setting', helper: 'Changes with your phone', icon: Monitor },
  ]
  return <motion.div className="sheet-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
    <motion.section className="flow-sheet theme-sheet" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 28, stiffness: 300 }} onClick={(event) => event.stopPropagation()}>
      <div className="sheet-handle" />
      <header className="sheet-header"><span className="sheet-icon"><Moon /></span><div><span className="eyebrow">Display</span><h2>Choose appearance</h2></div><button className="icon-button sheet-close" onClick={onClose} aria-label="Close appearance settings"><X /></button></header>
      <div className="theme-options">{options.map(({ id, label, helper, icon: Icon }) => <button className={value === id ? 'selected' : ''} key={id} onClick={() => onChange(id)} aria-pressed={value === id}><span><Icon /></span><div><strong>{label}</strong><small>{helper}</small></div><i>{value === id && <Check />}</i></button>)}</div>
      <p className="theme-note">Dark mode keeps payment status colors distinct while reducing glare on sensitive money screens.</p>
    </motion.section>
  </motion.div>
}

function ReceiptSheet({ transaction, onClose, onToast }: { transaction: Transaction; onClose: () => void; onToast: (message: string) => void }) {
  const statusIcon = transaction.status === 'completed' ? <Check /> : transaction.status === 'pending' ? <Clock3 /> : transaction.status === 'reversed' ? <RotateCcw /> : <AlertTriangle />
  return <motion.div className="sheet-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
    <motion.section className="flow-sheet receipt-sheet" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 28, stiffness: 300 }} onMouseDown={(event) => event.stopPropagation()}>
      <div className="sheet-handle" /><header className="sheet-header"><span className="sheet-icon"><ReceiptText /></span><div><span className="eyebrow">Transaction details</span><h2>Receipt</h2></div><button className="icon-button sheet-close" onClick={onClose}><X /></button></header>
      <div className={`receipt-status receipt-${transaction.status}`}><span>{statusIcon}</span><div><strong>{transaction.status[0].toUpperCase() + transaction.status.slice(1)}</strong><small>{statusMessage(transaction.status)}</small></div></div>
      <div className="receipt-hero"><span>{actionMeta[transaction.kind].label}</span><strong>{transaction.amount > 0 ? '+' : '−'}{money(transaction.amount)}</strong><small>{transaction.title}</small></div>
      <dl className="receipt-data"><div><dt>Reference</dt><dd>{transaction.reference}</dd></div><div><dt>Date</dt><dd>{transaction.detail.split('·').at(-1)}</dd></div><div><dt>Fee</dt><dd>$0.00</dd></div><div><dt>Total</dt><dd>{money(transaction.amount)}</dd></div></dl>
      <div className="timeline"><span className="eyebrow">Status timeline</span>{transaction.timeline.map((event, index) => <div className={`timeline-event ${event.state}`} key={`${event.label}-${index}`}><i>{event.state === 'done' ? <Check /> : event.state === 'error' ? <X /> : <Clock3 />}</i><span><strong>{event.label}</strong><small>{event.at}</small></span></div>)}</div>
      <div className="receipt-actions"><button onClick={() => onToast('Receipt shared')}><Send />Share</button><button onClick={() => onToast('Support journey coming in Phase 6')}><Phone />Get help</button></div>
    </motion.section>
  </motion.div>
}

function App() {
  const [tab, setTab] = useState<Tab>('home')
  const [activeFlow, setActiveFlow] = useState<ActionId | null>(null)
  const [balance, setBalance] = useState(2840.75)
  const [hidden, setHidden] = useState(false)
  const [transactions, setTransactions] = useState(initialTransactions)
  const [toast, setToast] = useState('')
  const [scenario, setScenario] = useState<DemoScenario>(defaultScenario)
  const [showScenarios, setShowScenarios] = useState(false)
  const [showThemes, setShowThemes] = useState(false)
  const [showCardControls, setShowCardControls] = useState(false)
  const [cardSettings, setCardSettings] = useState<CardSettings>({ frozen: false, online: true, contactless: true, atm: true, mobileWallet: true, overseas: false, dailyPurchaseLimit: 1000, dailyAtmLimit: 250 })
  const [appMode, setAppMode] = useState<'personal' | 'partner'>('personal')
  const [theme, setTheme] = useState<ThemePreference>(() => {
    const stored = localStorage.getItem('wallet4fun-theme')
    return stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system'
  })
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null)
  const visibleTransactions = useMemo(() => tab === 'home' ? transactions.slice(0, 3) : transactions, [tab, transactions])

  useLayoutEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const applyTheme = () => {
      const resolved = theme === 'system' ? (media.matches ? 'dark' : 'light') : theme
      document.documentElement.dataset.theme = resolved
      document.documentElement.style.colorScheme = resolved
    }
    localStorage.setItem('wallet4fun-theme', theme)
    applyTheme()
    media.addEventListener('change', applyTheme)
    return () => media.removeEventListener('change', applyTheme)
  }, [theme])

  const complete = (transaction: Transaction) => {
    if (transaction.status === 'completed') setBalance((value) => value + transaction.amount)
    setTransactions((items) => [transaction, ...items])
  }

  const tabs: { id: Tab; label: string; icon: typeof Home }[] = [
    { id: 'home', label: 'Home', icon: Home }, { id: 'activity', label: 'Activity', icon: History },
    { id: 'cards', label: 'Cards', icon: CreditCard }, { id: 'profile', label: 'Profile', icon: UserRound },
  ]

  if (appMode === 'partner') return <div className="app-stage"><main className="phone-shell partner-shell"><PartnerApp scenario={scenario} onExit={() => { setAppMode('personal'); setTab('home') }} onToast={setToast} /></main><AnimatePresence>{toast && <motion.button className="toast" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 15 }} onClick={() => setToast('')} onAnimationComplete={() => window.setTimeout(() => setToast(''), 2200)}><Check size={16} />{toast}</motion.button>}</AnimatePresence></div>

  return (
    <div className="app-stage">
      <main className="phone-shell">
        <AnimatePresence mode="wait">
          <motion.div className="screen" key={tab} initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: .2 }}>
            {tab === 'home' && <>
              <header className="topbar">
                <div className="profile-button"><span>KL</span><div><small>Good morning</small><strong>Ko Sloth</strong></div></div>
                <button className="icon-button notification"><Bell size={20} /><i /></button>
              </header>

              <section className="balance-card">
                <div className="glow glow-one" /><div className="glow glow-two" />
                <div className="balance-title"><span>Total balance</span><button onClick={() => setHidden((v) => !v)}>{hidden ? <Eye size={17} /> : <EyeOff size={17} />}</button></div>
                <motion.h1 key={hidden ? 'hidden' : 'shown'} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>{hidden ? '••••••' : money(balance)}</motion.h1>
                <div className="balance-footer"><span><Wifi size={15} /> Wallet ID · 4817</span><button onClick={() => { navigator.clipboard?.writeText('W4F-4817'); setToast('Wallet ID copied') }}>Copy ID</button></div>
              </section>

              <section className="quick-actions">
                {(['send', 'cashin', 'cashout', 'qr'] as ActionId[]).map((id, index) => { const Icon = actionMeta[id].icon; return <motion.button key={id} whileTap={{ scale: .92 }} onClick={() => setActiveFlow(id)}><span className={`action-icon action-${index}`}><Icon size={21} /></span><b>{id === 'qr' ? 'Scan' : actionMeta[id].label.replace(' money', '').replace('Cash ', '')}</b></motion.button> })}
              </section>

              <section className="feature-section">
                <div className="section-heading"><div><span className="eyebrow">Everyday essentials</span><h2>Pay & recharge</h2></div><button><MoreHorizontal /></button></div>
                <div className="service-grid">
                  <button onClick={() => setActiveFlow('topup')}><span><Phone /></span><b>Mobile</b><small>Top up</small></button>
                  <button onClick={() => setActiveFlow('bills')}><span><Lightbulb /></span><b>Bills</b><small>Pay now</small></button>
                  <button onClick={() => setActiveFlow('qr')}><span><QrCode /></span><b>Merchant</b><small>Scan QR</small></button>
                  <button onClick={() => setToast('More services are coming soon')}><span><CircleDollarSign /></span><b>Explore</b><small>View all</small></button>
                </div>
              </section>

              <motion.button className="reward-banner" whileTap={{ scale: .985 }} onClick={() => setToast('You have earned 240 FunPoints')}>
                <span className="reward-icon"><Zap size={22} fill="currentColor" /></span><span><small>This week</small><strong>You're on a money streak!</strong><em>3 smart payments · +240 points</em></span><ChevronRight />
              </motion.button>
            </>}

            {tab === 'activity' && <header className="page-header"><span className="eyebrow">Your money</span><h1>Activity</h1><p>Every movement, clearly explained.</p></header>}

            {tab === 'cards' && <>
              <header className="page-header"><span className="eyebrow">Wallet cards</span><h1>Your cards</h1><p>A safer way to pay online and in person.</p></header>
              <motion.section className={`virtual-card ${cardSettings.frozen ? 'card-frozen' : ''}`} initial={{ rotateY: -8, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }}><div className="card-brand"><span>Wallet<span>4</span>Fun</span><Wifi /></div><strong>•••• &nbsp; •••• &nbsp; •••• &nbsp; 4817</strong><div><span><small>CARD HOLDER</small>Ko Sloth</span><span><small>{cardSettings.frozen ? 'STATUS' : 'EXPIRES'}</small>{cardSettings.frozen ? 'FROZEN' : '08/29'}</span></div></motion.section>
              <button className="settings-row" onClick={() => setShowCardControls(true)}><span>{cardSettings.frozen ? <Snowflake /> : <ShieldCheck />}</span><div><strong>Card controls</strong><small>{cardSettings.frozen ? 'Card is frozen' : 'Freeze, limits, online payments'}</small></div><ChevronRight /></button>
            </>}

            {tab === 'profile' && <>
              <header className="page-header"><span className="eyebrow">Account</span><h1>Profile</h1><p>Verified and protected.</p></header>
              <section className="identity-card"><span className="avatar-large">KL</span><div><h2>Ko Sloth</h2><p>+95 9 777 123 456</p><span><ShieldCheck size={15} /> Identity verified</span></div></section>
              <button className="partner-mode-entry" onClick={() => setAppMode('partner')}><span><Store /></span><div><small>Wallet4Fun Partner</small><strong>Switch to Moonlight Market</strong><em>Accept payments and manage sales</em></div><ChevronRight /></button>
              <button className="settings-row appearance-row" onClick={() => setShowThemes(true)}><span>{theme === 'dark' ? <Moon /> : theme === 'light' ? <Sun /> : <Monitor />}</span><div><strong>Appearance</strong><small>{theme === 'system' ? 'Use device setting' : `${theme[0].toUpperCase()}${theme.slice(1)} mode`}</small></div><ChevronRight /></button>
              <button className="settings-row demo-controls-row" onClick={() => setShowScenarios(true)}><span><Settings2 /></span><div><strong>Demo controls</strong><small>Next outcome: {scenario.offline ? 'connection interrupted' : scenario.outcome}</small></div><ChevronRight /></button>
              {['Security & biometrics', 'Limits & verification', 'Help and support'].map((label, i) => <button className="settings-row" key={label} onClick={() => setToast(`${label} opened`)}><span>{i === 0 ? <Fingerprint /> : i === 1 ? <ShieldCheck /> : <Phone />}</span><div><strong>{label}</strong><small>{i === 0 ? 'Face ID is enabled' : i === 1 ? 'View wallet limits' : 'We’re here 24/7'}</small></div><ChevronRight /></button>)}
            </>}

            {(tab === 'home' || tab === 'activity') && <section className={`activity-section ${tab === 'activity' ? 'activity-full' : ''}`}>
              <div className="section-heading"><div><span className="eyebrow">Latest movements</span><h2>Recent activity</h2></div>{tab === 'home' && <button className="text-button" onClick={() => setTab('activity')}>See all</button>}</div>
              <div className="transactions">{visibleTransactions.map((transaction) => <TransactionRow key={transaction.id} transaction={transaction} onClick={() => setSelectedTransaction(transaction)} />)}</div>
            </section>}
          </motion.div>
        </AnimatePresence>

        <nav className="bottom-nav" aria-label="Primary navigation">
          {tabs.map(({ id, label, icon: Icon }) => <button className={tab === id ? 'active' : ''} key={id} onClick={() => setTab(id)}><span><Icon size={21} />{tab === id && <motion.i layoutId="nav-dot" />}</span><b>{label}</b></button>)}
        </nav>
      </main>

      <AnimatePresence>{activeFlow === 'send' && <TransferJourney balance={balance} scenario={scenario} onClose={() => setActiveFlow(null)} onComplete={complete} />}</AnimatePresence>
      <AnimatePresence>{activeFlow === 'qr' && <MerchantQrJourney balance={balance} scenario={scenario} onClose={() => setActiveFlow(null)} onComplete={complete} />}</AnimatePresence>
      <AnimatePresence>{activeFlow === 'bills' && <BillPaymentJourney balance={balance} scenario={scenario} onClose={() => setActiveFlow(null)} onComplete={complete} />}</AnimatePresence>
      <AnimatePresence>{activeFlow === 'cashin' && <CashJourney direction="cashin" balance={balance} scenario={scenario} onClose={() => setActiveFlow(null)} onComplete={complete} />}</AnimatePresence>
      <AnimatePresence>{activeFlow === 'cashout' && <CashJourney direction="cashout" balance={balance} scenario={scenario} onClose={() => setActiveFlow(null)} onComplete={complete} />}</AnimatePresence>
      <AnimatePresence>{activeFlow && !['send', 'qr', 'bills', 'cashin', 'cashout'].includes(activeFlow) && <FlowSheet action={activeFlow} balance={balance} scenario={scenario} onClose={() => setActiveFlow(null)} onComplete={complete} />}</AnimatePresence>
      <AnimatePresence>{showScenarios && <ScenarioSheet scenario={scenario} onChange={setScenario} onClose={() => setShowScenarios(false)} />}</AnimatePresence>
      <AnimatePresence>{showThemes && <ThemeSheet value={theme} onChange={setTheme} onClose={() => setShowThemes(false)} />}</AnimatePresence>
      <AnimatePresence>{showCardControls && <CardControls settings={cardSettings} onChange={setCardSettings} onClose={() => setShowCardControls(false)} onToast={setToast} />}</AnimatePresence>
      <AnimatePresence>{selectedTransaction && <ReceiptSheet transaction={selectedTransaction} onClose={() => setSelectedTransaction(null)} onToast={setToast} />}</AnimatePresence>
      <AnimatePresence>{toast && <motion.button className="toast" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 15 }} onClick={() => setToast('')} onAnimationComplete={() => window.setTimeout(() => setToast(''), 2200)}><Check size={16} />{toast}</motion.button>}</AnimatePresence>
    </div>
  )
}

export default App
