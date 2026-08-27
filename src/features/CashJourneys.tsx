import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  AlertTriangle, ArrowLeft, Banknote, Building2, Check, ChevronRight, Clock3,
  CreditCard, Fingerprint, Landmark, MapPin, Navigation, Plus, RefreshCw,
  ShieldCheck, Smartphone, Store, WalletCards, X,
} from 'lucide-react'
import { buildTimeline, statusMessage, type DemoScenario, type WalletTransaction } from '../core/demoEngine'

type Direction = 'cashin' | 'cashout'
type MethodId = 'bank' | 'card' | 'wallet' | 'agent'
type Step = 'source' | 'details' | 'amount' | 'review' | 'instructions' | 'success'
type Props = { direction: Direction; balance: number; scenario: DemoScenario; onClose: () => void; onComplete: (transaction: WalletTransaction) => void }

const money = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
const ref = (direction: Direction) => `W4F-${direction === 'cashin' ? 'CI' : 'CO'}-${Math.floor(100000 + Math.random() * 900000)}`

const methods: Record<Direction, { id: MethodId; title: string; description: string; meta: string; icon: typeof Landmark }[]> = {
  cashin: [
    { id: 'bank', title: 'Linked bank account', description: 'Pull money securely from your bank', meta: 'Free · Usually instant', icon: Landmark },
    { id: 'card', title: 'Debit card', description: 'Add money using Visa or Mastercard', meta: '1.5% fee · Instant', icon: CreditCard },
    { id: 'wallet', title: 'Another wallet', description: 'Move money from a supported wallet', meta: '$0.50 fee · Instant', icon: Smartphone },
    { id: 'agent', title: 'Cash deposit at an agent', description: 'Hand cash to a verified local agent', meta: 'Free · Nearby locations', icon: Store },
  ],
  cashout: [
    { id: 'bank', title: 'Bank account', description: 'Send money to your own bank account', meta: 'Free · Up to 1 business day', icon: Landmark },
    { id: 'card', title: 'Eligible debit card', description: 'Send money back to a supported card', meta: '1% fee · Usually instant', icon: CreditCard },
    { id: 'wallet', title: 'Another wallet', description: 'Transfer to your account at another wallet', meta: '$0.50 fee · Instant', icon: Smartphone },
    { id: 'agent', title: 'Withdraw cash at an agent', description: 'Collect physical cash nearby', meta: '$1 fee · Ready in minutes', icon: Store },
  ],
}

const agents = [
  { name: 'Shwe Corner Store', distance: '0.4 km', hours: 'Open until 8:00 PM', liquidity: '$500 available' },
  { name: 'Downtown Mobile Hub', distance: '0.9 km', hours: 'Open until 9:30 PM', liquidity: '$1,200 available' },
]

function Header({ direction, title, eyebrow, onBack, onClose }: { direction: Direction; title: string; eyebrow: string; onBack?: () => void; onClose: () => void }) {
  return <header className="sheet-header cash-header"><button className="icon-button" onClick={onBack ?? onClose} aria-label={onBack ? 'Go back' : direction === 'cashin' ? 'Cash in' : 'Cash out'}>{onBack ? <ArrowLeft /> : direction === 'cashin' ? <Plus /> : <Banknote />}</button><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div><button className="icon-button sheet-close" onClick={onClose} aria-label="Close"><X /></button></header>
}

export function CashJourney({ direction, balance, scenario, onClose, onComplete }: Props) {
  const [step, setStep] = useState<Step>('source')
  const [methodId, setMethodId] = useState<MethodId>('bank')
  const [amount, setAmount] = useState('')
  const [bank, setBank] = useState<'KBZ' | 'AYA'>('KBZ')
  const [card, setCard] = useState<'4817' | 'new'>('4817')
  const [wallet, setWallet] = useState<'Wave Money' | 'KBZPay'>('Wave Money')
  const [walletAccount, setWalletAccount] = useState('')
  const [agentIndex, setAgentIndex] = useState(0)
  const [newCardNumber, setNewCardNumber] = useState('')
  const numericAmount = Number(amount)
  const method = methods[direction].find((item) => item.id === methodId)!
  const fee = useMemo(() => methodId === 'card' ? numericAmount * (direction === 'cashin' ? .015 : .01) : methodId === 'wallet' ? .5 : methodId === 'agent' && direction === 'cashout' ? 1 : 0, [direction, methodId, numericAmount])
  const total = direction === 'cashin' ? numericAmount + fee : numericAmount + fee
  const limit = scenario.tier === 'starter' ? 250 : methodId === 'agent' ? 500 : 2000
  const detailReady = methodId === 'wallet' ? walletAccount.trim().length >= 6 : methodId === 'card' && card === 'new' ? newCardNumber.replace(/\s/g, '').length >= 12 : true
  const amountReady = numericAmount > 0 && numericAmount <= limit && (direction === 'cashin' || total <= balance)
  const selectedSource = methodId === 'bank' ? `${bank} Bank · •• 8841` : methodId === 'card' ? (card === 'new' ? 'New debit card' : 'Visa debit · •• 4817') : methodId === 'wallet' ? `${wallet} · ${walletAccount || 'Account'}` : agents[agentIndex].name
  const arrival = methodId === 'bank' ? (direction === 'cashin' ? 'Usually instant' : 'Up to 1 business day') : methodId === 'agent' ? (direction === 'cashin' ? 'After agent confirms cash' : 'Token valid for 20 minutes') : 'Usually instant'

  const chooseMethod = (id: MethodId) => { setMethodId(id); setStep('details') }
  const finish = () => {
    const status = scenario.offline ? 'pending' : scenario.outcome
    onComplete({ id: crypto.randomUUID(), title: selectedSource, detail: `${direction === 'cashin' ? 'Cash in' : 'Cash out'} · Just now`, amount: direction === 'cashin' ? numericAmount : -total, time: 'Today', kind: direction, status, reference: ref(direction), timeline: buildTimeline(status) })
    setStep('success')
  }

  return <motion.div className="sheet-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
    <motion.section className={`flow-sheet journey-sheet cash-journey cash-${direction}`} initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 28, stiffness: 300 }} onMouseDown={(event) => event.stopPropagation()}><div className="sheet-handle" />
      <AnimatePresence mode="wait"><motion.div key={step} initial={{ opacity: 0, x: step === 'source' ? 0 : 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }}>
        {step === 'source' && <><Header direction={direction} eyebrow={direction === 'cashin' ? 'Add money' : 'Withdraw money'} title={direction === 'cashin' ? 'Where is the money coming from?' : 'Where should your money go?'} onClose={onClose} />
          <div className="cash-balance"><span><WalletCards /></span><div><small>Wallet balance</small><strong>{money(balance)}</strong></div>{direction === 'cashout' && <em>{scenario.tier === 'starter' ? 'Starter tier' : 'Verified tier'}</em>}</div>
          <span className="list-label">Choose a method</span><div className="cash-methods">{methods[direction].map(({ id, title, description, meta, icon: Icon }) => <button key={id} onClick={() => chooseMethod(id)}><span><Icon /></span><div><strong>{title}</strong><small>{description}</small><em>{meta}</em></div><ChevronRight /></button>)}</div>
          <button className="cash-manage" onClick={() => chooseMethod('bank')}><RefreshCw /><span><strong>View linked accounts</strong><small>2 banks and 1 card connected</small></span><ChevronRight /></button>
        </>}

        {step === 'details' && <><Header direction={direction} eyebrow={method.title} title={methodId === 'agent' ? 'Choose a nearby agent' : 'Choose your account'} onBack={() => setStep('source')} onClose={onClose} />
          {methodId === 'bank' && <><div className="account-options"><button className={bank === 'KBZ' ? 'selected' : ''} onClick={() => setBank('KBZ')}><span className="account-mark">KB</span><div><strong>KBZ Bank</strong><small>Savings · •• 8841</small></div><i>{bank === 'KBZ' && <Check />}</i></button><button className={bank === 'AYA' ? 'selected' : ''} onClick={() => setBank('AYA')}><span className="account-mark">AY</span><div><strong>AYA Bank</strong><small>Current · •• 2906</small></div><i>{bank === 'AYA' && <Check />}</i></button></div><div className="method-note"><ShieldCheck /><span>Only accounts in your verified name can be used. Your bank may ask you to approve this transfer.</span></div></>}
          {methodId === 'card' && <><div className="account-options"><button className={card === '4817' ? 'selected' : ''} onClick={() => setCard('4817')}><span className="account-mark card-mark"><CreditCard /></span><div><strong>Visa debit · 4817</strong><small>Expires 08/29</small></div><i>{card === '4817' && <Check />}</i></button><button className={card === 'new' ? 'selected' : ''} onClick={() => setCard('new')}><span className="account-mark"><Plus /></span><div><strong>Use a new debit card</strong><small>Visa or Mastercard</small></div><i>{card === 'new' && <Check />}</i></button></div>{card === 'new' && <label className="cash-input">Card number<input autoFocus value={newCardNumber} inputMode="numeric" onChange={(event) => setNewCardNumber(event.target.value.replace(/[^0-9 ]/g, ''))} placeholder="0000 0000 0000 0000" /></label>}<div className="method-note"><ShieldCheck /><span>{direction === 'cashin' ? 'Your bank may request 3D Secure approval before funds are added.' : 'Only cards eligible for push-to-card transfers are shown.'}</span></div></>}
          {methodId === 'wallet' && <><span className="list-label">Wallet provider</span><div className="wallet-options">{(['Wave Money', 'KBZPay'] as const).map((name) => <button className={wallet === name ? 'selected' : ''} key={name} onClick={() => setWallet(name)}><Smartphone /><span>{name}</span><i>{wallet === name && <Check />}</i></button>)}</div><label className="cash-input">{direction === 'cashin' ? 'Source wallet number' : 'Destination wallet number'}<input value={walletAccount} inputMode="tel" onChange={(event) => setWalletAccount(event.target.value)} placeholder="+95 9..." /></label><div className="method-note"><AlertTriangle /><span>Confirm the wallet number carefully. Transfers to another wallet cannot be recalled after completion.</span></div></>}
          {methodId === 'agent' && <><div className="agent-map"><MapPin /><span><strong>Verified agents near you</strong><small>Location is used only while this screen is open</small></span><button onClick={() => setAgentIndex(0)} aria-label="Select nearest agent"><Navigation /></button></div><div className="agent-options">{agents.map((agent, index) => <button className={agentIndex === index ? 'selected' : ''} key={agent.name} onClick={() => setAgentIndex(index)}><span><Store /></span><div><strong>{agent.name}</strong><small>{agent.distance} · {agent.hours}</small><em>{direction === 'cashout' ? agent.liquidity : 'Cash deposits available'}</em></div><i>{agentIndex === index && <Check />}</i></button>)}</div></>}
          <button className="primary-button" disabled={!detailReady} onClick={() => setStep('amount')}>Continue <ChevronRight /></button>
        </>}

        {step === 'amount' && <><Header direction={direction} eyebrow={method.title} title={direction === 'cashin' ? 'How much will you add?' : 'How much will you withdraw?'} onBack={() => setStep('details')} onClose={onClose} />
          <div className="cash-source-summary"><span>{methodId === 'agent' ? <Store /> : methodId === 'card' ? <CreditCard /> : methodId === 'wallet' ? <Smartphone /> : <Landmark />}</span><div><strong>{selectedSource}</strong><small>{arrival}</small></div><button onClick={() => setStep('details')}>Change</button></div>
          <label className="cash-amount-label">Amount<div className="cash-amount-input"><span>$</span><input autoFocus value={amount} inputMode="decimal" onChange={(event) => setAmount(event.target.value.replace(/[^0-9.]/g, ''))} placeholder="0.00" /></div></label>
          <div className="cash-quick-amounts">{[25, 50, 100, direction === 'cashout' ? 200 : 500].map((value) => <button key={value} onClick={() => setAmount(String(value))}>${value}</button>)}</div>
          <div className="cash-limit"><span>{direction === 'cashout' ? 'Available to withdraw' : 'Remaining per-transaction limit'}</span><strong>{money(direction === 'cashout' ? Math.min(balance, limit) : limit)}</strong></div>
          {numericAmount > limit && <div className="inline-error"><AlertTriangle />This method has a {money(limit)} per-transaction limit.</div>}{direction === 'cashout' && total > balance && <div className="inline-error"><AlertTriangle />Your wallet balance does not cover the amount and fee.</div>}
          <button className="primary-button" disabled={!amountReady} onClick={() => setStep('review')}>Review {direction === 'cashin' ? 'cash in' : 'withdrawal'} <ChevronRight /></button>
        </>}

        {step === 'review' && <><Header direction={direction} eyebrow="Confirm details" title={direction === 'cashin' ? 'Review cash in' : 'Review cash out'} onBack={() => setStep('amount')} onClose={onClose} />
          <div className="cash-review"><small>{direction === 'cashin' ? 'Wallet receives' : 'You receive'}</small><strong>{money(numericAmount)}</strong><span>via {selectedSource}</span></div>
          <dl className="cash-review-lines"><div><dt>Amount</dt><dd>{money(numericAmount)}</dd></div><div><dt>Fee</dt><dd>{fee ? money(fee) : 'Free'}</dd></div><div><dt>{direction === 'cashin' ? 'Source charged' : 'Wallet debited'}</dt><dd>{money(total)}</dd></div><div><dt>Timing</dt><dd>{arrival}</dd></div></dl>
          {methodId === 'agent' && <div className="agent-warning"><AlertTriangle /><span><strong>{direction === 'cashin' ? 'Hand over cash only after agent verification' : 'Confirm the agent before showing your token'}</strong><small>Wallet4Fun will never ask for your PIN or verification code.</small></span></div>}
          {scenario.risk === 'elevated' && <div className="risk-note"><ShieldCheck /><span><strong>Extra verification required</strong><small>This transaction is unusual for your account.</small></span></div>}
          <button className="primary-button" onClick={() => methodId === 'agent' ? setStep('instructions') : finish()}><Fingerprint />{methodId === 'agent' ? (direction === 'cashin' ? 'Create deposit instruction' : 'Authorize withdrawal') : `Confirm ${direction === 'cashin' ? 'cash in' : 'cash out'}`}</button>
        </>}

        {step === 'instructions' && <><Header direction={direction} eyebrow={direction === 'cashin' ? 'Deposit instruction' : 'Withdrawal token'} title={direction === 'cashin' ? 'Show this to the agent' : 'Collect your cash'} onBack={() => setStep('review')} onClose={onClose} />
          <div className="cash-token"><span>{direction === 'cashin' ? 'Deposit code' : 'One-time withdrawal token'}</span><strong>{direction === 'cashin' ? '482 917' : 'W4F 730 184'}</strong><small>Expires in 19:42</small></div>
          <div className="agent-instruction"><span><Store /></span><div><strong>{agents[agentIndex].name}</strong><small>{agents[agentIndex].distance} · {agents[agentIndex].hours}</small></div></div>
          <ol className="cash-steps"><li><i>1</i><span>{direction === 'cashin' ? `Give the agent ${money(numericAmount)}` : 'Show the token after confirming the agent name'}</span></li><li><i>2</i><span>{direction === 'cashin' ? 'Wait while the agent verifies and accepts the deposit' : `Count and confirm you received ${money(numericAmount)}`}</span></li><li><i>3</i><span>{direction === 'cashin' ? 'Your balance updates after confirmation' : 'Confirm cash received before leaving'}</span></li></ol>
          <div className="agent-warning"><AlertTriangle /><span><strong>Keep your transaction private</strong><small>Do not share this code or token with anyone except the selected agent.</small></span></div>
          <button className="primary-button" onClick={finish}>{direction === 'cashin' ? 'Agent accepted my cash' : 'I received the cash'} <Check /></button>
        </>}

        {step === 'success' && <div className="cash-success"><motion.span className={`journey-outcome-icon ${scenario.offline ? 'pending' : scenario.outcome}`} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>{!scenario.offline && scenario.outcome === 'completed' ? <Check /> : scenario.outcome === 'pending' || scenario.offline ? <Clock3 /> : <AlertTriangle />}</motion.span><span className="eyebrow">{scenario.offline ? 'Pending' : scenario.outcome}</span><h2>{scenario.offline || scenario.outcome === 'pending' ? 'We are checking the result' : scenario.outcome === 'completed' ? (direction === 'cashin' ? 'Money added to your wallet' : 'Cash out complete') : 'Transaction not completed'}</h2><strong>{money(numericAmount)}</strong><p>{scenario.offline ? 'Do not retry. Your activity will update when the provider responds.' : statusMessage(scenario.outcome)}</p><div className="cash-success-source"><span>{methodId === 'agent' ? <Store /> : methodId === 'card' ? <CreditCard /> : methodId === 'wallet' ? <Smartphone /> : <Building2 />}</span><div><strong>{selectedSource}</strong><small>{arrival}</small></div></div><button className="primary-button" onClick={onClose}>Back to wallet</button></div>}
      </motion.div></AnimatePresence>
    </motion.section>
  </motion.div>
}
