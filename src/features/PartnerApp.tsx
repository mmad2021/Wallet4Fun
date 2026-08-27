import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import QRCode from "qrcode";
import {
  ArrowDownLeft,
  ArrowLeft,
  Bell,
  Building2,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Download,
  Eye,
  EyeOff,
  Home,
  Landmark,
  LifeBuoy,
  MapPin,
  MoreHorizontal,
  QrCode,
  ReceiptText,
  RefreshCw,
  Search,
  ShieldCheck,
  Settings2,
  Share2,
  Store,
  Users,
  UserRound,
  WalletCards,
  X,
} from "lucide-react";
import type { DemoScenario, TransactionStatus } from "../core/demoEngine";

type PartnerTab = "home" | "payments" | "accept" | "more";
type PaymentFilter = "all" | "completed" | "pending";
type PartnerSetting = "settlements" | "profile" | "payments" | "support";
type PartnerPreferences = { settlementSchedule: string; businessName: string; address: string; tips: boolean; receipts: boolean; sound: boolean };
type PartnerPayment = {
  id: string;
  customer: string;
  amount: number;
  time: string;
  status: TransactionStatus;
  reference: string;
  note?: string;
  fee: number;
};
type Props = {
  scenario: DemoScenario;
  onExit: () => void;
  onToast: (message: string) => void;
};

const money = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    value,
  );
const initialPayments: PartnerPayment[] = [
  {
    id: "p1",
    customer: "Maya Chen",
    amount: 18.4,
    time: "Today, 10:42 AM",
    status: "completed",
    reference: "W4F-MP-814204",
    note: "Order #1842",
    fee: 0.28,
  },
  {
    id: "p2",
    customer: "Aung Min",
    amount: 42,
    time: "Today, 9:18 AM",
    status: "completed",
    reference: "W4F-MP-772810",
    note: "Table 6",
    fee: 0.63,
  },
  {
    id: "p3",
    customer: "Nadi Win",
    amount: 9.75,
    time: "Yesterday, 6:31 PM",
    status: "pending",
    reference: "W4F-MP-561092",
    fee: 0,
  },
  {
    id: "p4",
    customer: "Ko Sai",
    amount: 27.2,
    time: "Yesterday, 3:06 PM",
    status: "completed",
    reference: "W4F-MP-438127",
    fee: 0.41,
  },
];

function PartnerHeader({
  title,
  subtitle,
  onNotify,
}: {
  title: string;
  subtitle: string;
  onNotify: () => void;
}) {
  return (
    <header className="partner-topbar">
      <div className="partner-business-mark">MM</div>
      <div>
        <small>{subtitle}</small>
        <strong>{title}</strong>
      </div>
      <button onClick={onNotify} aria-label="Notifications">
        <Bell />
        <i />
      </button>
    </header>
  );
}

function PaymentRow({
  payment,
  onClick,
}: {
  payment: PartnerPayment;
  onClick: () => void;
}) {
  return (
    <button className="partner-payment-row" onClick={onClick}>
      <span className={`partner-payment-icon status-${payment.status}`}>
        {payment.status === "completed" ? <ArrowDownLeft /> : <Clock3 />}
      </span>
      <div>
        <strong>{payment.customer}</strong>
        <small>
          {payment.time}
          {payment.note ? ` · ${payment.note}` : ""}
        </small>
      </div>
      <span>
        <b>+{money(payment.amount)}</b>
        <small className={`status-${payment.status}`}>{payment.status}</small>
      </span>
    </button>
  );
}

function PaymentDetail({
  payment,
  onClose,
  onToast,
}: {
  payment: PartnerPayment;
  onClose: () => void;
  onToast: (message: string) => void;
}) {
  return (
    <motion.div
      className="sheet-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={onClose}
    >
      <motion.section
        className="flow-sheet partner-payment-detail"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="sheet-handle" />
        <header className="sheet-header">
          <span className="sheet-icon">
            <ReceiptText />
          </span>
          <div>
            <span className="eyebrow">Payment details</span>
            <h2>Incoming payment</h2>
          </div>
          <button className="icon-button sheet-close" onClick={onClose}>
            <X />
          </button>
        </header>
        <div className={`partner-detail-status ${payment.status}`}>
          <span>{payment.status === "completed" ? <Check /> : <Clock3 />}</span>
          <strong>
            {payment.status === "completed"
              ? "Payment received"
              : "Provider confirmation pending"}
          </strong>
        </div>
        <div className="partner-detail-amount">
          <small>Gross payment</small>
          <strong>{money(payment.amount)}</strong>
          <span>from {payment.customer}</span>
        </div>
        <dl className="partner-detail-lines">
          <div>
            <dt>Reference</dt>
            <dd>{payment.reference}</dd>
          </div>
          <div>
            <dt>Order note</dt>
            <dd>{payment.note ?? "None"}</dd>
          </div>
          <div>
            <dt>Processing fee</dt>
            <dd>{payment.fee ? money(payment.fee) : "Pending"}</dd>
          </div>
          <div>
            <dt>Net amount</dt>
            <dd>{money(payment.amount - payment.fee)}</dd>
          </div>
          <div>
            <dt>Settlement</dt>
            <dd>
              {payment.status === "completed"
                ? "Next business day"
                : "After confirmation"}
            </dd>
          </div>
        </dl>
        <div className="partner-detail-actions">
          <button onClick={() => onToast("Receipt shared")}>
            <Share2 />
            Share receipt
          </button>
          <button onClick={() => onToast("Refund journey opened")}>
            <RefreshCw />
            Issue refund
          </button>
        </div>
      </motion.section>
    </motion.div>
  );
}

function PartnerSettings({
  view,
  onBack,
  onToast,
  preferences,
  onChange,
}: {
  view: PartnerSetting;
  onBack: () => void;
  onToast: (message: string) => void;
  preferences: PartnerPreferences;
  onChange: (next: PartnerPreferences) => void;
}) {
  const { settlementSchedule, businessName, address, tips, receipts, sound } = preferences;
  const update = (patch: Partial<PartnerPreferences>) => onChange({ ...preferences, ...patch });
  const copy = {
    settlements: ["Settlements", "Payout schedule and bank account"],
    profile: ["Business profile", "Store details and team access"],
    payments: ["Payment settings", "Checkout and receipt preferences"],
    support: ["Partner support", "Help, disputes and account safety"],
  }[view];
  const save = (message: string) => {
    onToast(message);
    onBack();
  };

  return (
    <motion.section
      className="partner-settings-page"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
    >
      <header className="partner-subheader">
        <button onClick={onBack} aria-label="Back to business settings"><ArrowLeft /></button>
        <div><span className="eyebrow">Moonlight Market</span><h1>{copy[0]}</h1></div>
      </header>
      <p className="partner-settings-intro">{copy[1]}</p>

      {view === "settlements" && <>
        <div className="partner-setting-card partner-bank-card">
          <span><Landmark /></span><div><small>Settlement account</small><strong>KBZ Business · •• 8841</strong><em>Verified account</em></div><button onClick={() => onToast("Bank account change started")}>Change</button>
        </div>
        <div className="partner-setting-section"><label>Automatic settlement</label><div className="partner-choice-row">{["Daily", "Weekly", "Manual"].map((option) => <button key={option} className={settlementSchedule === option ? "active" : ""} onClick={() => update({ settlementSchedule: option })}>{option}</button>)}</div></div>
        <div className="partner-info-banner"><CalendarDays /><div><strong>Next settlement</strong><small>{settlementSchedule === "Manual" ? "Funds remain available until you settle" : settlementSchedule === "Weekly" ? "Monday, Aug 24 · by 5 PM" : "Tomorrow · by 5 PM"}</small></div></div>
        <button className="primary-button partner-primary" onClick={() => save("Settlement preferences saved")}>Save settlement settings</button>
      </>}

      {view === "profile" && <>
        <div className="partner-logo-editor"><span>MM</span><div><strong>Business logo</strong><small>Shown on QR checkout and receipts</small></div><button onClick={() => onToast("Logo uploader opened")}>Edit</button></div>
        <div className="partner-setting-form"><label>Business name<input value={businessName} onChange={(event) => update({ businessName: event.target.value })} /></label><label>Store address<input value={address} onChange={(event) => update({ address: event.target.value })} /></label></div>
        <div className="partner-setting-list"><button onClick={() => onToast("Locations opened")}><span><MapPin /></span><div><strong>Locations</strong><small>1 active store</small></div><ChevronRight /></button><button onClick={() => onToast("Team management opened")}><span><Users /></span><div><strong>Staff access</strong><small>2 team members</small></div><ChevronRight /></button></div>
        <button className="primary-button partner-primary" disabled={!businessName.trim() || !address.trim()} onClick={() => save("Business profile updated")}>Save business profile</button>
      </>}

      {view === "payments" && <>
        <div className="partner-setting-list toggles"><div><span><ReceiptText /></span><div><strong>Ask for a tip</strong><small>Offer 5%, 10% and 15% at checkout</small></div><button className={tips ? "on" : ""} onClick={() => update({ tips: !tips })} aria-label="Toggle tips"><i /></button></div><div><span><Share2 /></span><div><strong>Digital receipts</strong><small>Offer receipts after every payment</small></div><button className={receipts ? "on" : ""} onClick={() => update({ receipts: !receipts })} aria-label="Toggle receipts"><i /></button></div><div><span><Bell /></span><div><strong>Payment sound</strong><small>Play a confirmation on this device</small></div><button className={sound ? "on" : ""} onClick={() => update({ sound: !sound })} aria-label="Toggle payment sound"><i /></button></div></div>
        <div className="partner-info-banner"><ShieldCheck /><div><strong>Payment confirmation</strong><small>Always verify the received screen before handing over goods.</small></div></div>
        <button className="primary-button partner-primary" onClick={() => save("Payment preferences saved")}>Save payment settings</button>
      </>}

      {view === "support" && <>
        <div className="partner-support-hero"><span><LifeBuoy /></span><h2>How can we help?</h2><p>Partner specialists are available around the clock.</p><button onClick={() => onToast("Support chat started")}>Start secure chat</button></div>
        <div className="partner-setting-list"><button onClick={() => onToast("Dispute centre opened")}><span><ShieldCheck /></span><div><strong>Disputes and chargebacks</strong><small>Review evidence and open cases</small></div><ChevronRight /></button><button onClick={() => onToast("Refund guide opened")}><span><RefreshCw /></span><div><strong>Refund a payment</strong><small>Refund eligibility and timelines</small></div><ChevronRight /></button><button onClick={() => onToast("Help centre opened")}><span><ReceiptText /></span><div><strong>Guides and FAQs</strong><small>Payments, QR and settlements</small></div><ChevronRight /></button></div>
      </>}
    </motion.section>
  );
}

export function PartnerApp({ scenario, onExit, onToast }: Props) {
  const [tab, setTab] = useState<PartnerTab>("home");
  const [balanceHidden, setBalanceHidden] = useState(false);
  const [payments, setPayments] = useState(initialPayments);
  const [selected, setSelected] = useState<PartnerPayment | null>(null);
  const [qrMode, setQrMode] = useState<"open" | "fixed">("open");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [qrData, setQrData] = useState("");
  const [qrNonce, setQrNonce] = useState(0);
  const [paymentReceived, setPaymentReceived] = useState(false);
  const [paymentQuery, setPaymentQuery] = useState("");
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>("all");
  const [settingsView, setSettingsView] = useState<PartnerSetting | null>(null);
  const [preferences, setPreferences] = useState<PartnerPreferences>({ settlementSchedule: "Daily", businessName: "Moonlight Market", address: "Downtown, Yangon", tips: true, receipts: true, sound: true });
  const numericAmount = Number(amount);
  const availableBalance =
    payments
      .filter((item) => item.status === "completed")
      .reduce((sum, item) => sum + item.amount - item.fee, 0) + 1180.24;
  const todayTotal = payments
    .filter(
      (item) => item.time.startsWith("Today") && item.status === "completed",
    )
    .reduce((sum, item) => sum + item.amount, 0);
  const filteredPayments = useMemo(() => {
    const query = paymentQuery.trim().toLowerCase();
    return payments.filter((payment) => {
      const matchesFilter =
        paymentFilter === "all" || payment.status === paymentFilter;
      const haystack =
        `${payment.customer} ${payment.reference} ${payment.note ?? ""} ${payment.amount}`.toLowerCase();
      return matchesFilter && (!query || haystack.includes(query));
    });
  }, [payments, paymentFilter, paymentQuery]);
  const qrPayload = useMemo(
    () =>
      JSON.stringify({
        scheme: "W4F-MERCHANT",
        version: 1,
        merchantId: "MM-20481",
        merchant: "Moonlight Market",
        currency: "USD",
        amount: qrMode === "fixed" ? numericAmount : undefined,
        note: note || undefined,
        requestId: `MP-${Date.now().toString().slice(-8)}-${qrNonce}`,
      }),
    [qrMode, numericAmount, note, qrNonce],
  );

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(qrPayload, {
      width: 420,
      margin: 2,
      color: { dark: "#241c29", light: "#ffffff" },
      errorCorrectionLevel: "M",
    }).then((url) => {
      if (active) setQrData(url);
    });
    return () => {
      active = false;
    };
  }, [qrPayload]);

  const simulatePayment = () => {
    const paidAmount =
      qrMode === "fixed" && numericAmount ? numericAmount : 24.6;
    const status = scenario.offline ? "pending" : scenario.outcome;
    const payment: PartnerPayment = {
      id: crypto.randomUUID(),
      customer: "Thiri Aye",
      amount: paidAmount,
      time: "Today, just now",
      status,
      reference: `W4F-MP-${Math.floor(100000 + Math.random() * 900000)}`,
      note: note || undefined,
      fee: status === "completed" ? paidAmount * 0.015 : 0,
    };
    setPayments((items) => [payment, ...items]);
    setPaymentReceived(true);
    onToast(
      status === "completed"
        ? `Payment received: ${money(paidAmount)}`
        : `Payment ${status}`,
    );
  };

  const tabs: { id: PartnerTab; label: string; icon: typeof Home }[] = [
    { id: "home", label: "Home", icon: Home },
    { id: "payments", label: "Payments", icon: ReceiptText },
    { id: "accept", label: "Accept", icon: QrCode },
    { id: "more", label: "More", icon: MoreHorizontal },
  ];

  return (
    <div className="partner-app">
      <AnimatePresence mode="wait">
        <motion.div
          className="partner-screen"
          key={tab}
          initial={{ opacity: 0, y: 7 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
        >
          {tab === "home" && (
            <>
              <PartnerHeader
                title="Moonlight Market"
                subtitle="Partner dashboard"
                onNotify={() => onToast("No new partner notifications")}
              />
              <section className="partner-balance-card">
                <div>
                  <span>Available to settle</span>
                  <button onClick={() => setBalanceHidden(!balanceHidden)}>
                    {balanceHidden ? <Eye /> : <EyeOff />}
                  </button>
                </div>
                <h1>{balanceHidden ? "••••••" : money(availableBalance)}</h1>
                <div>
                  <span>
                    <Landmark />
                    Settlement bank · •• 8841
                  </span>
                  <button onClick={() => { setTab("more"); setSettingsView("settlements"); }}>
                    Settle funds
                  </button>
                </div>
              </section>
              <div className="partner-metrics">
                <div>
                  <small>Today’s sales</small>
                  <strong>{money(todayTotal)}</strong>
                  <span>2 completed payments</span>
                </div>
                <div>
                  <small>Next settlement</small>
                  <strong>{money(availableBalance)}</strong>
                  <span>Tomorrow by 5 PM</span>
                </div>
              </div>
              <button
                className="partner-accept-cta"
                onClick={() => setTab("accept")}
              >
                <span>
                  <QrCode />
                </span>
                <div>
                  <strong>Accept a payment</strong>
                  <small>Present QR or share a payment link</small>
                </div>
                <ChevronRight />
              </button>
              <div className="partner-section-heading">
                <div>
                  <span>Live activity</span>
                  <h2>Recent payments</h2>
                </div>
                <button onClick={() => setTab("payments")}>View all</button>
              </div>
              <div className="partner-payment-list">
                {payments.slice(0, 4).map((payment) => (
                  <PaymentRow
                    key={payment.id}
                    payment={payment}
                    onClick={() => setSelected(payment)}
                  />
                ))}
              </div>
            </>
          )}

          {tab === "payments" && (
            <>
              <PartnerHeader
                title="Payments"
                subtitle="Moonlight Market"
                onNotify={() => onToast("Payment alerts are enabled")}
              />
              <div className="partner-page-title">
                <span className="eyebrow">Transactions</span>
                <h1>Incoming payments</h1>
                <p>Search, review and manage customer payments.</p>
              </div>
              <div className="partner-payment-search">
                <Search />
                <input
                  value={paymentQuery}
                  onChange={(event) => setPaymentQuery(event.target.value)}
                  placeholder="Customer, reference or amount"
                />
              </div>
              <div className="partner-filter-row">
                {(["all", "completed", "pending"] as PaymentFilter[]).map(
                  (filter) => (
                    <button
                      key={filter}
                      className={paymentFilter === filter ? "active" : ""}
                      onClick={() => setPaymentFilter(filter)}
                    >
                      {filter[0].toUpperCase() + filter.slice(1)}
                    </button>
                  ),
                )}
              </div>
              <div className="partner-date-summary">
                <span>
                  {filteredPayments.length} payment
                  {filteredPayments.length === 1 ? "" : "s"}
                </span>
                <strong>
                  {money(
                    filteredPayments.reduce(
                      (sum, payment) => sum + payment.amount,
                      0,
                    ),
                  )}
                </strong>
              </div>
              <div className="partner-payment-list full">
                {filteredPayments.length ? (
                  filteredPayments.map((payment) => (
                    <PaymentRow
                      key={payment.id}
                      payment={payment}
                      onClick={() => setSelected(payment)}
                    />
                  ))
                ) : (
                  <div className="partner-empty-payments">
                    <Search />
                    <strong>No payments found</strong>
                    <span>Try another search or status filter.</span>
                  </div>
                )}
              </div>
            </>
          )}

          {tab === "accept" && (
            <>
              <PartnerHeader
                title="Accept payment"
                subtitle="Moonlight Market"
                onNotify={() => onToast("QR payments are online")}
              />
              {paymentReceived ? (
                <div className="partner-paid-state">
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}>
                    <Check />
                  </motion.span>
                  <small>Payment received</small>
                  <h2>
                    {money(
                      qrMode === "fixed" && numericAmount
                        ? numericAmount
                        : 24.6,
                    )}
                  </h2>
                  <p>
                    The payment has been added to today’s activity and will be
                    included in settlement.
                  </p>
                  <button
                    className="primary-button"
                    onClick={() => {
                      setPaymentReceived(false);
                      setAmount("");
                      setNote("");
                    }}
                  >
                    Accept another payment
                  </button>
                  <button
                    className="secondary-button"
                    onClick={() => setTab("payments")}
                  >
                    View transaction
                  </button>
                </div>
              ) : (
                <>
                  <div className="partner-qr-modes">
                    <button
                      className={qrMode === "open" ? "active" : ""}
                      onClick={() => setQrMode("open")}
                    >
                      Customer enters amount
                    </button>
                    <button
                      className={qrMode === "fixed" ? "active" : ""}
                      onClick={() => setQrMode("fixed")}
                    >
                      Set exact amount
                    </button>
                  </div>
                  {qrMode === "fixed" && (
                    <label className="partner-amount-label">
                      Amount
                      <div>
                        <span>$</span>
                        <input
                          autoFocus
                          inputMode="decimal"
                          value={amount}
                          onChange={(event) =>
                            setAmount(
                              event.target.value.replace(/[^0-9.]/g, ""),
                            )
                          }
                          placeholder="0.00"
                        />
                      </div>
                    </label>
                  )}
                  <label className="partner-note-label">
                    Order note (optional)
                    <input
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      placeholder="e.g. Order #1843"
                      maxLength={40}
                    />
                  </label>
                  <div
                    className={`partner-qr-card ${qrMode === "fixed" && !numericAmount ? "disabled" : ""}`}
                  >
                    <span className="partner-verified">
                      <Store />
                      Moonlight Market <Check />
                    </span>
                    {qrData && (
                      <img
                        src={qrData}
                        alt="Wallet4Fun merchant payment QR code"
                      />
                    )}
                    <strong>
                      {qrMode === "fixed" && numericAmount
                        ? money(numericAmount)
                        : "Scan to pay"}
                    </strong>
                    <small>Merchant ID MM-20481</small>
                  </div>
                  <div className="partner-qr-status">
                    <i />
                    <span>Ready for customer scan</span>
                    <button
                      onClick={() => {
                        setQrNonce((value) => value + 1)
                        onToast("Payment QR refreshed")
                      }}
                    >
                      <RefreshCw />
                    </button>
                  </div>
                  <div className="partner-share-actions">
                    <button onClick={() => onToast("Payment link shared")}>
                      <Share2 />
                      Share link
                    </button>
                    <button onClick={() => onToast("QR image saved")}>
                      <Download />
                      Save QR
                    </button>
                  </div>
                  <button
                    className="partner-simulate"
                    disabled={qrMode === "fixed" && !numericAmount}
                    onClick={simulatePayment}
                  >
                    Simulate customer payment
                  </button>
                </>
              )}
            </>
          )}

          {tab === "more" && (
            <>
              {settingsView ? <PartnerSettings view={settingsView} onBack={() => setSettingsView(null)} onToast={onToast} preferences={preferences} onChange={setPreferences} /> : <><PartnerHeader
                title="Business"
                subtitle="Partner settings"
                onNotify={() => onToast("Business profile is verified")}
              />
              <div className="partner-business-card">
                <span>MM</span>
                <div>
                  <h2>{preferences.businessName}</h2>
                  <p>{preferences.address}</p>
                  <small>
                    <Check />
                    Verified partner
                  </small>
                </div>
              </div>
              <button className="partner-switch-mode" onClick={onExit}>
                <span>
                  <UserRound />
                </span>
                <div>
                  <strong>Switch to personal wallet</strong>
                  <small>Return to your Wallet4Fun account</small>
                </div>
                <ChevronRight />
              </button>
              <div className="partner-management">
                <button onClick={() => setSettingsView("settlements")}>
                  <span>
                    <Landmark />
                  </span>
                  <div>
                    <strong>Settlements</strong>
                    <small>{preferences.settlementSchedule} to KBZ Bank · •• 8841</small>
                  </div>
                  <ChevronRight />
                </button>
                <button onClick={() => setSettingsView("profile")}>
                  <span>
                    <Building2 />
                  </span>
                  <div>
                    <strong>Business profile</strong>
                    <small>Store details, locations and staff</small>
                  </div>
                  <ChevronRight />
                </button>
                <button onClick={() => setSettingsView("payments")}>
                  <span>
                    <Settings2 />
                  </span>
                  <div>
                    <strong>Payment settings</strong>
                    <small>Receipts, tips and notifications</small>
                  </div>
                  <ChevronRight />
                </button>
                <button onClick={() => setSettingsView("support")}>
                  <span>
                    <WalletCards />
                  </span>
                  <div>
                    <strong>Partner support</strong>
                    <small>Disputes, refunds and help</small>
                  </div>
                  <ChevronRight />
                </button>
              </div></>}
            </>
          )}
        </motion.div>
      </AnimatePresence>
      <nav className="partner-bottom-nav" aria-label="Partner navigation">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            className={tab === id ? "active" : ""}
            key={id}
            onClick={() => { setTab(id); if (id !== "more") setSettingsView(null); }}
          >
            <span>
              <Icon />
              {id === "accept" && <i />}
            </span>
            <b>{label}</b>
          </button>
        ))}
      </nav>
      <AnimatePresence>
        {selected && (
          <PaymentDetail
            payment={selected}
            onClose={() => setSelected(null)}
            onToast={onToast}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
