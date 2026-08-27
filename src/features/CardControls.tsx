import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  AlertTriangle, ArrowLeft, Ban, Check, ChevronRight, CircleDollarSign, Copy,
  CreditCard, Eye, EyeOff, Fingerprint, Globe2, LockKeyhole, MapPin, Radio,
  RefreshCw, ShieldAlert, ShieldCheck, Smartphone, Snowflake, Wifi, X,
} from 'lucide-react'

export type CardSettings = {
  frozen: boolean
  online: boolean
  contactless: boolean
  atm: boolean
  mobileWallet: boolean
  overseas: boolean
  dailyPurchaseLimit: number
  dailyAtmLimit: number
}

type View = 'main' | 'limits' | 'details' | 'replace'
type Props = { settings: CardSettings; onChange: (settings: CardSettings) => void; onClose: () => void; onToast: (message: string) => void }

const money = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)

function Header({ title, eyebrow, onBack, onClose }: { title: string; eyebrow: string; onBack?: () => void; onClose: () => void }) {
  return <header className="sheet-header card-control-header"><button className="icon-button" onClick={onBack ?? onClose} aria-label={onBack ? 'Go back' : 'Card controls'}>{onBack ? <ArrowLeft /> : <CreditCard />}</button><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div><button className="icon-button sheet-close" onClick={onClose} aria-label="Close card controls"><X /></button></header>
}

function Toggle({ enabled, disabled, onClick }: { enabled: boolean; disabled?: boolean; onClick: () => void }) {
  return <button className={`card-toggle ${enabled ? 'on' : ''}`} disabled={disabled} onClick={onClick} aria-pressed={enabled}><i /></button>
}

export function CardControls({ settings, onChange, onClose, onToast }: Props) {
  const [view, setView] = useState<View>('main')
  const [detailsVisible, setDetailsVisible] = useState(false)
  const [replacementReason, setReplacementReason] = useState<'lost' | 'stolen' | 'damaged'>('lost')
  const [purchaseLimit, setPurchaseLimit] = useState(String(settings.dailyPurchaseLimit))
  const [atmLimit, setAtmLimit] = useState(String(settings.dailyAtmLimit))
  const update = (patch: Partial<CardSettings>, message?: string) => { onChange({ ...settings, ...patch }); if (message) onToast(message) }
  const toggle = (key: 'online' | 'contactless' | 'atm' | 'mobileWallet' | 'overseas', label: string) => update({ [key]: !settings[key] }, `${label} ${settings[key] ? 'disabled' : 'enabled'}`)
  const saveLimits = () => { update({ dailyPurchaseLimit: Math.max(0, Number(purchaseLimit)), dailyAtmLimit: Math.max(0, Number(atmLimit)) }, 'Card limits updated'); setView('main') }
  const replaceCard = () => { update({ frozen: true }, 'Current card cancelled. Replacement ordered'); onClose() }

  return <motion.div className="sheet-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
    <motion.section className="flow-sheet journey-sheet card-controls-sheet" role="dialog" aria-modal="true" aria-label="Card controls" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 28, stiffness: 300 }} onMouseDown={(event) => event.stopPropagation()}><div className="sheet-handle" />
      <AnimatePresence mode="wait"><motion.div key={view} initial={{ opacity: 0, x: view === 'main' ? 0 : 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }}>
        {view === 'main' && <><Header eyebrow="Virtual card · 4817" title="Card controls" onClose={onClose} />
          <div className={`control-card-preview ${settings.frozen ? 'frozen' : ''}`}><div><span>Wallet<span>4</span>Fun</span><Wifi /></div><strong>•••• 4817</strong><small>{settings.frozen ? 'Card frozen' : 'Ready to use'}</small></div>
          <button className={`freeze-control ${settings.frozen ? 'frozen' : ''}`} onClick={() => update({ frozen: !settings.frozen }, settings.frozen ? 'Card unfrozen' : 'Card frozen')}><span>{settings.frozen ? <RefreshCw /> : <Snowflake />}</span><div><strong>{settings.frozen ? 'Unfreeze card' : 'Freeze card'}</strong><small>{settings.frozen ? 'Allow new card payments again' : 'Temporarily stop all new transactions'}</small></div><ChevronRight /></button>
          {settings.frozen && <div className="frozen-notice"><Snowflake /><span><strong>New transactions are blocked</strong><small>Pending payments may still complete. Your wallet balance and transfers still work.</small></span></div>}
          <span className="card-section-label">Where your card works</span><div className={`card-control-list ${settings.frozen ? 'controls-disabled' : ''}`}>
            <div><span><Globe2 /></span><div><strong>Online payments</strong><small>Web purchases and subscriptions</small></div><Toggle enabled={settings.online} disabled={settings.frozen} onClick={() => toggle('online', 'Online payments')} /></div>
            <div><span><Radio /></span><div><strong>Contactless</strong><small>Tap your physical card</small></div><Toggle enabled={settings.contactless} disabled={settings.frozen} onClick={() => toggle('contactless', 'Contactless payments')} /></div>
            <div><span><CircleDollarSign /></span><div><strong>Cash withdrawals</strong><small>ATM access</small></div><Toggle enabled={settings.atm} disabled={settings.frozen} onClick={() => toggle('atm', 'Cash withdrawals')} /></div>
            <div><span><Smartphone /></span><div><strong>Mobile wallet</strong><small>Pay with your phone or watch</small></div><Toggle enabled={settings.mobileWallet} disabled={settings.frozen} onClick={() => toggle('mobileWallet', 'Mobile wallet')} /></div>
            <div><span><MapPin /></span><div><strong>Overseas payments</strong><small>In-person use outside your home country</small></div><Toggle enabled={settings.overseas} disabled={settings.frozen} onClick={() => toggle('overseas', 'Overseas payments')} /></div>
          </div>
          <span className="card-section-label">Security & management</span><div className="card-management-list">
            <button onClick={() => setView('limits')}><span><CircleDollarSign /></span><div><strong>Spending limits</strong><small>{money(settings.dailyPurchaseLimit)} purchases · {money(settings.dailyAtmLimit)} ATM daily</small></div><ChevronRight /></button>
            <button onClick={() => setView('details')}><span><Eye /></span><div><strong>Card details</strong><small>Number, expiry date and security code</small></div><ChevronRight /></button>
            <button onClick={() => onToast('PIN reminder opened securely')}><span><LockKeyhole /></span><div><strong>View PIN</strong><small>Requires biometric verification</small></div><ChevronRight /></button>
            <button className="danger-row" onClick={() => setView('replace')}><span><ShieldAlert /></span><div><strong>Replace or report card</strong><small>Lost, stolen or damaged</small></div><ChevronRight /></button>
          </div>
        </>}

        {view === 'limits' && <><Header eyebrow="Spending controls" title="Set daily limits" onBack={() => setView('main')} onClose={onClose} />
          <div className="limit-usage"><span><ShieldCheck /></span><div><strong>$186 spent today</strong><small>Across 4 completed card payments</small></div></div>
          <label className="card-limit-input"><span><strong>Purchase limit</strong><small>Online, contactless and chip payments</small></span><div><b>$</b><input value={purchaseLimit} inputMode="numeric" onChange={(event) => setPurchaseLimit(event.target.value.replace(/[^0-9]/g, ''))} /></div></label>
          <div className="limit-presets">{[500, 1000, 2000].map((value) => <button className={Number(purchaseLimit) === value ? 'selected' : ''} key={value} onClick={() => setPurchaseLimit(String(value))}>{money(value)}</button>)}</div>
          <label className="card-limit-input"><span><strong>ATM withdrawal limit</strong><small>Maximum cash withdrawals each day</small></span><div><b>$</b><input value={atmLimit} inputMode="numeric" onChange={(event) => setAtmLimit(event.target.value.replace(/[^0-9]/g, ''))} /></div></label>
          <div className="limit-presets">{[100, 250, 500].map((value) => <button className={Number(atmLimit) === value ? 'selected' : ''} key={value} onClick={() => setAtmLimit(String(value))}>{money(value)}</button>)}</div>
          <div className="card-security-note"><Fingerprint /><span>Changing limits requires device authentication. Limits reset at midnight local time.</span></div>
          <button className="primary-button" disabled={!Number(purchaseLimit) || !Number(atmLimit)} onClick={saveLimits}><Fingerprint />Verify and save limits</button>
        </>}

        {view === 'details' && <><Header eyebrow="Sensitive information" title="Card details" onBack={() => { setView('main'); setDetailsVisible(false) }} onClose={onClose} />
          {!detailsVisible ? <div className="details-gate"><span><LockKeyhole /></span><h3>Verify it is you</h3><p>Card details can be used to make payments. Check your surroundings before revealing them.</p><button className="primary-button" onClick={() => setDetailsVisible(true)}><Fingerprint />Reveal card details</button></div> : <><div className="revealed-card"><div><span>Wallet<span>4</span>Fun</span><button onClick={() => setDetailsVisible(false)} aria-label="Hide card details"><EyeOff /></button></div><strong>5412 8490 6307 4817</strong><div><span><small>EXPIRY</small>08/29</span><span><small>CVV</small>284</span></div></div><div className="detail-copy-list"><button onClick={() => { navigator.clipboard?.writeText('5412849063074817'); onToast('Card number copied') }}><span>Card number</span><strong>•••• 4817</strong><Copy /></button><button onClick={() => { navigator.clipboard?.writeText('08/29'); onToast('Expiry date copied') }}><span>Expiry date</span><strong>08/29</strong><Copy /></button></div><div className="card-security-note"><ShieldCheck /><span>Never share your card details in messages or with someone claiming to be Wallet4Fun support.</span></div></>}
        </>}

        {view === 'replace' && <><Header eyebrow="Card security" title="Replace or report card" onBack={() => setView('main')} onClose={onClose} />
          <div className="replacement-warning"><AlertTriangle /><span><strong>This permanently cancels card 4817</strong><small>It cannot be reactivated. Use Freeze card if you think you may find it.</small></span></div>
          <span className="card-section-label">What happened?</span><div className="replacement-options">{([['lost', 'I lost my card'], ['stolen', 'My card was stolen'], ['damaged', 'My card is damaged']] as const).map(([id, label]) => <button className={replacementReason === id ? 'selected' : ''} key={id} onClick={() => setReplacementReason(id)}><span>{id === 'damaged' ? <Ban /> : <ShieldAlert />}</span><strong>{label}</strong><i>{replacementReason === id && <Check />}</i></button>)}</div>
          <dl className="replacement-summary"><div><dt>Replacement fee</dt><dd>{replacementReason === 'damaged' ? '$5.00' : 'Free'}</dd></div><div><dt>Estimated delivery</dt><dd>5-8 business days</dd></div><div><dt>Virtual card</dt><dd>Available immediately</dd></div></dl>
          <button className="danger-button" onClick={replaceCard}><ShieldAlert />Cancel card and order replacement</button>
        </>}
      </motion.div></AnimatePresence>
    </motion.section>
  </motion.div>
}
