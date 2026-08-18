/**
 * Stable application ports. Production adapters may use REST, GraphQL, gRPC
 * gateways, or native SDKs without changing UI components.
 */
export type Money = Readonly<{ amount: string; currency: string }>

export type TransactionRequest = Readonly<{
  clientRequestId: string
  type: 'wallet_transfer' | 'cash_in' | 'cash_out' | 'airtime' | 'bill' | 'merchant_payment'
  amount: Money
  destination: string
  metadata?: Record<string, string>
}>

export type TransactionResult = Readonly<{
  transactionId: string
  status: 'pending' | 'completed' | 'failed'
  createdAt: string
  balance: Money
}>

export interface WalletGateway {
  getBalance(signal?: AbortSignal): Promise<Money>
  getTransactions(cursor?: string, signal?: AbortSignal): Promise<readonly TransactionResult[]>
  quote(request: TransactionRequest, signal?: AbortSignal): Promise<{ fee: Money; expiresAt: string }>
  submit(request: TransactionRequest, authorization: string, signal?: AbortSignal): Promise<TransactionResult>
}

export interface DeviceSecurity {
  isDeviceTrusted(): Promise<boolean>
  authorize(reason: string): Promise<{ proof: string; expiresAt: string }>
  getSecret(key: string): Promise<string | null>
  setSecret(key: string, value: string): Promise<void>
  clearSession(): Promise<void>
}

