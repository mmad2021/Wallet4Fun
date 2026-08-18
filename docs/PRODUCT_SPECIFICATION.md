# Wallet4Fun Product Specification

**Status:** Living specification  
**Product:** Cross-platform consumer mobile wallet demonstration  
**Implementation:** React, TypeScript, Vite, Motion, Capacitor  
**Primary objective:** Demonstrate a credible, delightful end-to-end wallet experience whose frontend boundaries can later integrate with a regulated transaction engine and native security services.

## 1. Product principles

1. **Trust before speed.** Always make the recipient, merchant, amount, fees, timing, and consequences clear before an irreversible action.
2. **Feature-specific journeys.** Cash, airtime, bill, transfer, and QR products use their real operational steps rather than a generic payment wizard.
3. **The backend is authoritative.** Client balances, quotes, limits, identities, risk decisions, and completion states are presentation data—not security controls.
4. **Progressive security.** Use session assurance for ordinary navigation and transaction-bound step-up for risk, not repetitive authentication on every screen.
5. **Recoverable uncertainty.** Pending, interrupted, reversed, expired, and disputed transactions are first-class states.
6. **Inclusive motion.** Motion explains hierarchy and state change, respects reduced-motion preferences, and never blocks completion.

## 2. Personas and demo modes

- **Verified everyday user:** Full product access with normal limits.
- **Entry-tier user:** Restricted limits and upgrade prompts.
- **New user:** Registration, identity verification, and first-use education.
- **At-risk user:** New device or unusual transaction requiring stronger authorization.

The demo scenario engine must allow a reviewer to select balance, verification tier, risk level, connectivity, and the next transaction outcome. Outcomes are deterministic: completed, pending, declined, failed, reversed, or limit exceeded.

## 3. Shared transaction lifecycle

Transactions progress through domain states rather than screen names:

`draft → validating → quoted → awaiting_authorization → submitted → processing → completed`

Alternative terminal or recovery states are `declined`, `failed`, `expired`, `reversed`, `refunded`, `partially_refunded`, `under_review`, and `disputed`.

Every submission requires a unique client request ID. A retry after an ambiguous network response reuses the same ID and retrieves the existing result instead of creating a second transfer.

## 4. Product journeys

### 4.1 Registration and identity

Country/language → phone → OTP → consent → personal details → document capture → selfie/liveness → compliance questions → review state → tier assignment → PIN → device-bound biometric/passkey → recovery setup → first-use guidance.

The demo includes OTP expiry and throttling, document quality failure, manual review, rejection, save/resume, and tier-upgrade outcomes.

### 4.2 Wallet transfer

Recipient source → identifier entry → server-side resolution → masked verified identity → amount/note → balance and limit validation → expiring fee/FX quote → scam warning when appropriate → review → risk decision → transaction-bound authorization → processing → receipt.

Exceptions: unregistered or blocked recipient, changed recipient identity, insufficient balance, expired quote, duplicate submission, pending transfer, failure, reversal, and recall request.

### 4.3 Cash in

Funding method → agent or source discovery → verified agent/source details → amount and limits → one-time deposit instruction → agent acceptance → cash handover confirmation → pending credit → receipt.

Bank and card funding paths include source linking, issuer authorization, processing time, and failure or chargeback messaging.

### 4.4 Cash out

Agent/ATM discovery → liquidity and opening-hours check → amount → fee and limits → strong authorization → short-lived withdrawal token → agent acceptance → physical cash confirmation → receipt.

Exceptions: insufficient agent liquidity, expired token, agent timeout, partial payout, no cash received, and disputed payout.

### 4.5 Airtime and bundles

Beneficiary → carrier detection/correction → prepaid/postpaid validation → airtime/data/voice/roaming catalogue → denomination or bundle → optional schedule → irreversible-delivery warning → payment → operator fulfillment → dual-reference receipt.

Exceptions: unsupported carrier, invalid number, unavailable package, operator timeout, and payment reversal after failed fulfillment.

### 4.6 Bill payment

Category → provider → account/reference capture → bill inquiry → customer and bill details → supported payment amount → fee and posting time → review → authorization → payment accepted → biller posting → receipt.

Exceptions: invalid account, no bill due, partial payment unsupported, duplicate bill, delayed posting, and “paid but service not updated.” Prepaid utilities add token delivery and retrieval.

### 4.7 Merchant QR

**Merchant-presented:** camera education/permission → scan → payload validation → backend merchant resolution → static/dynamic amount → order/tip/reward → review → authorization → processing → receipt.

**Consumer-presented:** authorization → short-lived rotating QR → merchant initiation → merchant/amount review → approval/decline → receipt.

Exceptions: invalid, malicious, unsupported, or expired QR; merchant mismatch; changed amount; offline submission; pending result; refund.

### 4.8 History, receipts, and support

Every transaction has a status timeline, monetary breakdown, counterparty, timestamps, appropriate external references, resulting balance, repeat/share/download actions, and contextual support. Support distinguishes automatic reversal, merchant refund, transfer recall, user dispute, and cash non-dispensation.

### 4.9 Limits and security

The limits center shows verification tier, transaction/daily/monthly/balance limits, usage, restrictions, and upgrade requirements. Security includes devices, sessions, biometric/passkey controls, PIN changes, lockout, suspicious-login review, lost-phone logout, notification controls, recovery, cooling-off periods, and scam education.

## 5. Phased development

### Phase 0 — Experience prototype (complete)

- Animated wallet dashboard and responsive Capacitor shell
- Simulated core service entry points
- Balance, activity, virtual card, and profile surfaces
- Initial backend and device-security contracts

### Phase 1 — Transaction foundation

- Typed lifecycle and status transitions
- Deterministic scenario engine and reviewer controls
- Persistent transaction detail and status timeline
- Feature-specific receipt labels and references
- Completed, pending, failed, declined, and reversed demonstrations
- Explicit demo/production boundary

**Acceptance:** A reviewer can choose an outcome, submit a transaction, see the correct lifecycle/status, open it from history, and inspect a credible receipt without relying on random behavior.

### Phase 2 — Transfer and merchant payments

**Status:** Core showcase journeys implemented; recall/refund recovery remains scheduled for Phase 6.

- Recipient search/resolution, recent contacts, favorites, and invitation
- Quote expiry, limits, new-recipient scam warning, and risk decision
- Merchant-presented QR scanner simulation and EMV-style payload validation
- Merchant resolution, static/dynamic amount, tip, and promotion
- Transfer recall and merchant refund entry points

### Phase 3 — Cash network

- Agent map/list, identity, opening hours, and liquidity
- Separate cash-in instruction and cash-out token journeys
- Agent acceptance, timeout, token expiry, and physical-cash confirmation
- Cash non-dispensation dispute

### Phase 4 — Airtime and bills

- Carrier detection and product catalogue
- Operator fulfillment separate from wallet payment
- Bill provider discovery, account inquiry, bill details, and posting status
- Prepaid utility-token delivery and retrieval
- Saved billers, reminders, recurring top-up, and autopay

### Phase 5 — Onboarding, trust, and controls

- Complete onboarding/KYC simulation with verification tiers
- Limits center and upgrade journey
- Device/session management and risk-based authorization
- Recovery, lockout, cooling-off periods, and fraud education

### Phase 6 — Service and resilience

- Refund, reversal, dispute, evidence, and case-tracking journeys
- Offline/reconnect and ambiguous-result recovery
- Push-notification inbox and deep links
- Accessibility audit, localization, currency/number/date rules
- Performance budgets, analytics taxonomy, and privacy controls

### Phase 7 — Production integration readiness

- Real gateway and secure-native adapters
- Contract tests and generated API client
- Threat model and OWASP MASVS verification
- Observability redaction, dependency policy, SBOM, and signed-build pipeline
- Environment management, feature flags, and staged rollout controls

## 6. Out of scope for the frontend demo

No frontend simulation constitutes real KYC, authentication, authorization, ledger posting, fraud detection, QR trust, card-data protection, or regulatory compliance. Production completion depends on backend, operations, legal/compliance, native platform, and security work.
