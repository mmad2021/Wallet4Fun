export type TransactionStatus = 'completed' | 'pending' | 'declined' | 'failed' | 'reversed'
export type ActionId = 'send' | 'cashin' | 'cashout' | 'topup' | 'bills' | 'qr'
export type DemoOutcome = TransactionStatus
export type RiskLevel = 'normal' | 'elevated'
export type KycTier = 'starter' | 'verified'

export type DemoScenario = Readonly<{
  outcome: DemoOutcome
  risk: RiskLevel
  tier: KycTier
  offline: boolean
}>

export type TimelineEvent = Readonly<{
  label: string
  at: string
  state: 'done' | 'current' | 'upcoming' | 'error'
}>

export type WalletTransaction = {
  id: string
  title: string
  detail: string
  amount: number
  time: string
  kind: ActionId
  status: TransactionStatus
  reference: string
  timeline: TimelineEvent[]
}

export const defaultScenario: DemoScenario = {
  outcome: 'completed', risk: 'normal', tier: 'verified', offline: false,
}

export function buildTimeline(outcome: DemoOutcome, time = 'Just now'): TimelineEvent[] {
  const base: TimelineEvent[] = [
    { label: 'Transaction created', at: time, state: 'done' },
    { label: 'Details validated', at: time, state: 'done' },
    { label: 'Authorization approved', at: time, state: 'done' },
  ]
  if (outcome === 'completed') return [...base, { label: 'Completed', at: time, state: 'done' }]
  if (outcome === 'pending') return [...base, { label: 'Processing with provider', at: 'In progress', state: 'current' }, { label: 'Completion', at: 'Expected shortly', state: 'upcoming' }]
  if (outcome === 'reversed') return [...base, { label: 'Completed', at: time, state: 'done' }, { label: 'Automatically reversed', at: time, state: 'error' }]
  return [...base.slice(0, outcome === 'declined' ? 2 : 3), { label: outcome === 'declined' ? 'Declined by risk checks' : 'Provider processing failed', at: time, state: 'error' }]
}

export function statusMessage(status: TransactionStatus) {
  return {
    completed: 'Money moved successfully', pending: 'Provider confirmation is pending',
    declined: 'No money was moved', failed: 'The transaction could not be completed',
    reversed: 'The original amount was returned',
  }[status]
}
