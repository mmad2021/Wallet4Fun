# Wallet4Fun

A motion-forward, frontend-only mobile-wallet demo built with React, TypeScript, Vite, and Capacitor. The current experience includes an animated balance dashboard, wallet transfers, cash in/out, airtime, bill and merchant payments, transaction history, virtual cards, and account-security surfaces.

## Run it

```bash
npm install
npm run dev
```

Build and synchronize the native shells:

```bash
npm run build
npx cap sync
npx cap open android
# On macOS: npx cap open ios
```

## Architecture

The UI currently uses deterministic in-memory demo state. Production boundaries live in `src/core/contracts.ts`:

- `WalletGateway` isolates transaction-engine transport from screens and workflows.
- `DeviceSecurity` isolates biometrics, hardware-backed storage, and session clearing from Capacitor/native implementations.
- Monetary API values are strings, preventing binary floating-point values from entering production contracts.
- Every transaction accepts a client-generated request ID for backend idempotency.
- Authorization proof is passed separately at submission time and should be short-lived and bound to the transaction.

Before connecting a real backend, move transaction orchestration into application-level use cases backed by TanStack Query, implement the two ports above, and replace the demo store. Never treat client-side checks, balances, fees, or success states as authoritative.

## Production security gates

This demo deliberately does not pretend to provide backend security. A release requires, at minimum:

- OAuth/OIDC Authorization Code + PKCE, token rotation, session revocation, and server-side authorization
- Hardware-backed secret storage and biometric transaction step-up
- Device attestation, root/jailbreak risk signals, and app-integrity validation
- Server-side idempotency, replay protection, velocity limits, fraud controls, and immutable ledger/audit records
- TLS everywhere, an evaluated certificate-pinning strategy, and key rotation procedures
- Screenshot/overlay protections on sensitive native screens and strict WebView navigation policy
- Redacted logs, crash telemetry, dependency scanning, SBOM generation, and signed builds
- OWASP MASVS testing, threat modeling, penetration testing, and applicable KYC/AML/PCI/privacy compliance

## Commands

```bash
npm run lint
npm run build
```

The Google Fonts import is convenient for the demo. Production builds should bundle approved font assets locally to avoid an external runtime dependency.
