# BMU Bank

A marketing site, member dashboard, and admin approvals console for BMU, a community bank in Sacramento, California. The member dashboard uses a real Postgres ledger for balances, deposits, and transfers.

## Stack

- SvelteKit 3 with Svelte 5
- TypeScript
- Tailwind CSS 4
- Source Serif 4 and Inter, self-hosted through Fontsource
- svelte-sonner for custom notifications
- Supabase Auth, Postgres, and Storage with local Supabase for development
- `qrcode` for wallet QR codes
- `fflate` for KYC document ZIP downloads

## Getting started

You need Bun, Docker, and the Supabase CLI.

```bash
bun install
supabase start
supabase migration up
bun run seed:user
bun run seed:admin
bun run dev
```

Open the local URL printed by Vite.

The local Supabase stack uses its own ports so it can run next to other projects:

| Service       | URL                      |
| ------------- | ------------------------ |
| API           | `http://127.0.0.1:54331` |
| Database      | `http://127.0.0.1:54332` |
| Studio        | `http://127.0.0.1:54333` |
| Email testing | `http://127.0.0.1:54334` |

## Seed credentials

`bun run seed:user` creates or updates a local member and seeds a 90-day ledger history:

```text
Email: member@bmubank.com
Password: Password123!
PIN: 123456
```

The seed script reads the local API URL and API keys from `supabase status`. It creates the matching profile, assigns the account number, hashes the PIN through the database function, and upserts the ledger history. New accounts start at $0 with empty states.

`bun run seed:admin` creates or updates a local admin account and grants the `admin` role. Admin accounts sign in at `/admin/login` with their email and password. They do not use a member transaction PIN.

```text
Email: admin@bmubank.com
Password: Admin123!
```

You can override the seed values with `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`.

To promote any existing account to an admin, update its profile role in SQL:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'person@example.com');
```

Remove admin access with `set role = 'member'`. The admin role is checked in the `/admin` layout, in every admin action, and by the database review functions.

## Migrations

Apply schema changes without wiping the local database:

```bash
supabase migration up
```

Do not run `supabase db reset` unless you intentionally want to erase local users, profiles, PINs, deposits, and proofs.

To stop the local stack:

```bash
supabase stop
```

## Environment

Copy `.env.example` to `.env` for a fresh checkout. The example contains the local Supabase URL, local anon key, and a development cookie secret. For a hosted project, replace these with your project values and a long random `PIN_COOKIE_SECRET`.

`src/env.ts` declares the public Supabase variables for `$app/env/public` and the server-only `PIN_COOKIE_SECRET` for signing the PIN cookie.

## Scripts

| Command                         | What it does                                         |
| ------------------------------- | ---------------------------------------------------- |
| `bun run dev`                   | Start the development server                         |
| `bun run build`                 | Build the site for production                        |
| `bun run preview`               | Preview the production build                         |
| `bun run check`                 | Run Svelte and TypeScript checks                     |
| `bun run lint`                  | Check formatting and lint rules                      |
| `bun run format`                | Format the project with Prettier                     |
| `bun run seed:user`             | Create or refresh the seed member and ledger history |
| `bun run seed:admin`            | Create or refresh the local admin account and role   |
| `bun run settle:deposit <ref>`  | Fallback: mark a pending deposit as completed        |
| `bun run settle:transfer <ref>` | Fallback: mark a pending transfer as completed       |

The settle scripts are kept as a local fallback. Use the admin console for normal approvals, rejections, reviewer audit fields, and member-facing rejection notes.

## Pages

Public:

- `/` home
- `/about`
- `/personal-banking`
- `/business-banking`
- `/loans`
- `/cards`
- `/wealth`
- `/contact`
- `/privacy`
- `/terms`
- `/cookies`
- `/accessibility`

Auth:

- `/login`
- `/register`
- `/account/verify-pin`
- `/account/setup-pin`
- `/account/reset-password`

Dashboard:

- `/dashboard`
- `/dashboard/transactions`
- `/dashboard/transfers`
- `/dashboard/transfers/local`
- `/dashboard/transfers/international`
- `/dashboard/deposit`
- `/dashboard/kyc`
- `/dashboard/settings`
- `/dashboard/settings/password`
- `/dashboard/settings/pin`
- `/dashboard/support`

Admin:

- `/admin/login`
- `/admin`
- `/admin/kyc`
- `/admin/kyc/[userId]`
- `/admin/kyc/[userId]/documents`
- `/admin/deposits`
- `/admin/deposits/[reference]`
- `/admin/transfers`
- `/admin/transfers/[reference]`
- `/admin/members`
- `/admin/members/[userId]`
- `/admin/settings`
- `/admin/settings/contact`
- `/admin/logout`

`/account` redirects to `/dashboard`. The site also has a branded 404 page and a generated `/sitemap.xml`.

## Auth flow

- `src/hooks.server.ts` creates a Supabase server client and refreshes the session cookie on each request.
- `/login` submits a SvelteKit form action that calls `supabase.auth.signInWithPassword`, then redirects to `/account/verify-pin`.
- `/account/verify-pin` checks the 6-digit PIN through a database function. A correct PIN sets a signed httpOnly cookie and opens `/dashboard`.
- Existing accounts without a PIN are redirected to `/account/setup-pin` after password login and create one there.
- `/register` creates a Supabase user, stores a bcrypt hash of the PIN, signs the member in, and redirects to `/dashboard`.
- `/dashboard` requires a valid session, a PIN record, and a valid PIN cookie.
- Five incorrect PIN attempts lock PIN access for 15 minutes.
- Sign out clears both the Supabase session and the PIN cookie and returns to `/login`.
- The "Keep me signed in" checkbox controls whether the Supabase auth cookie is persistent or session-only. The PIN cookie lasts for the browser session.
- `/admin/login` is a separate admin entrance. It signs in with Supabase email and password and never asks for the member transaction PIN.
- `/admin` requires a signed-in account with `profiles.role = 'admin'`. Members who open an admin route are redirected back to the admin login.
- Admin sessions are browser-session cookies. `/admin/logout` clears the session and returns to `/admin/login`.
- Signing in through `/login` as an admin redirects to `/admin` instead of the member PIN flow. Signed-in admins are also redirected away from the member dashboard.
- Admins can send a member a secure password reset email from the member detail page. The email link opens `/account/reset-password`, where the member chooses a new password. BMU staff never see or set the password.

## Dashboard

- Desktop shell: navy sidebar and top bar, cream content, member card, notifications, and a profile menu.
- Mobile shell: app-style layout with five tabs: Activity, Transfer, Home, Deposit, and Profile.
- Dashboard home: available balance, money in and out, monthly net, account card, recent ledger activity, quick actions, account statistics, Quick Transfer with saved beneficiaries, and support.
- Profile settings: locked legal identity fields and editable contact details, including phone and structured address.
- Account number: 11-digit, generated by Postgres, unique, immutable, and displayed with a copy button.
- Password settings: requires the current password and signs out other sessions.
- Transaction PIN: requires the current PIN and keeps the current session active.
- Support: real contact methods and security guidance. Live chat is marked as coming next.
- Identity Verification: a full-width dashboard banner while unverified, a verified badge in the account card after approval, and a permanent Account navigation link.
- Local and international transfer pages are live, with saved beneficiaries, preview, pending review, and receipts.

## Admin console

- A separate admin shell shares the BMU navy, cream, and gold visual system with denser tables and its own navigation. The shell has Overview, Identity verification, Deposits, Transfers, Members, Contact details, and Deposit settings.
- The overview leads with the member directory total and its verified, pending KYC, and administrator breakdown. Pending approval counts sit beside it, followed by the queue cards and recently reviewed decisions.
- Member management is placed before the approvals queues in the admin navigation.
- Each queue has Pending and Reviewed tabs, search, pagination, responsive tables, and a detail page.
- KYC review shows every submitted field, the full State Security Number, signed document previews, and a Download all ZIP. Documents are served through five-minute signed URLs from private storage.
- Deposit review shows the amount, method, network, crypto conversion details, member balances, and the payment proof with preview and download links.
- Transfer review shows the amount, fee, total hold, beneficiary snapshot, memo, member balances, and the funds currently on hold.
- Approve and reject are available for KYC, deposits, and transfers. Rejections require a reason.
- KYC approval unlocks transfers for that member. KYC rejection stores the reason and lets the member correct and resubmit.
- Deposit approval credits the member available balance. Rejection marks the deposit failed and shows the review note to the member.
- Transfer approval settles the transfer. Rejection marks it failed, releases the hold, and shows the review note to the member.
- Every decision stores the reviewer, timestamp, and note where the schema supports it. The review functions check `public.is_admin()` inside Postgres, so the admin server does not use a service-role key.
- Admin RLS policies allow reading all profiles, KYC applications, transactions, and the two private document buckets. Members keep their existing row-level access.
- The review functions are `public.review_kyc(user_id, decision, reason)` and `public.review_transaction(reference, decision, reason)`.

## Member management

- `/admin/members` is a searchable directory with verification filters, account balances, roles, and join dates.
- The member detail page shows contact details, legal identity, account number, KYC status, balances, saved beneficiary count, and recent ledger activity.
- Admins can edit phone, address, zip, country, and account type. Legal name, date of birth, and account number remain locked in the database.
- Admins can grant or remove admin console access for another account. Self role changes are blocked.
- Admins can reset a member's transaction PIN. The PIN is cleared and the member creates a new one at their next sign-in.
- Admins can send a password reset email. The member follows the link to `/account/reset-password`, sets a new password, and signs in again. Passwords are never visible to staff.
- Member management uses admin-checked database functions. There are no account deletions in this slice.

## Admin ledger controls

- The member detail page has guided ledger actions that open a modal instead of exposing a long inline form.
- Post transaction walks through type, details, and review. The custom dropdown selects a credit or debit deposit, adjustment, interest, payment, or fee.
- Set available balance walks through the target balance, reason, and review. The difference is posted as a completed adjustment.
- Setting the same balance twice posts nothing and reports that no change was needed.
- Manual entries are completed immediately, show the description and category to the member, and appear in the member's transaction history.
- Every manual entry stores the admin reviewer, a timestamp, an optional internal note, and audit metadata. Balance overrides also store the previous and target balances.
- Existing transactions remain immutable. There are no edit or delete controls for ledger entries.
- The database functions are `public.admin_post_member_transaction` and `public.admin_set_member_balance`.

## Deposit settings and rates

- `/admin/settings` controls the bank transfer details and crypto wallets shown on `/dashboard/deposit`.
- Admins can change the bank name, optional account holder override, routing number, optional shared account number, and transfer instructions.
- If the account holder or shared account number is blank, the member's own name and BMU account number are used.
- Admins can change the USDT and Bitcoin wallet addresses, network labels, and fallback conversion rates.
- Admins can upload a custom QR code for each wallet, or remove it to return to the auto-generated QR code. Custom QR images accept PNG, JPG, or WebP up to 2 MB and are stored in the public `deposit-qr` bucket.
- Live USDT and Bitcoin USD rates come from CoinGecko. The provider response is cached for one minute.
- If live rates are enabled but the provider cannot be reached, the saved fallback rates are used automatically. Admins can also turn live pricing off.
- Crypto deposits store the rate used when the deposit was submitted, so later rate changes do not alter pending deposits.
- Changes to bank details, wallets, and rates apply to member deposit pages immediately.

## Site contact details

- `/admin/settings/contact` controls the support email, privacy email, phone number, and mailing address used across the site.
- These values replace the hardcoded contact details in the public header, footer, contact page, marketing pages, member support page, legal policies, service FAQs, and error pages.
- Vanity phone numbers such as `1-800-BMU-BANK` are supported. Letters map to the matching dial pad digits for the `tel:` link.
- The settings are stored in `public.site_settings` and read through a public select policy so public pages can render them.
- Changes apply to member-facing pages immediately, and existing pages pick up the new values on the next load.

## Deposits and ledger

- `public.transactions` is the checking account ledger. Available balance is completed transactions plus pending outgoing holds. Pending deposits are shown separately and do not affect the available balance.
- The dashboard balance, money in and out for the month, recent activity, and the transactions page all read from Postgres.
- `bun run seed:user` seeds the member with salary, rent, groceries, utilities, transport, savings transfers, dining, and subscriptions. The seeded balance ends at $24,860.42. Other accounts start at $0.
- The deposit page is a two-step wizard: choose a method and amount, then complete the payment and upload proof.
- Methods: Bank Transfer, USDT on TRC20, and Bitcoin.
- Limits: $10 minimum. Unverified members can deposit up to $10,000 per deposit and $25,000 daily; verified members can deposit up to $100,000 per deposit and $250,000 daily. Pending deposits count toward the daily limit.
- BMU charges no deposit fee. Crypto network fees are paid by the sender.
- Payment proof is required for every method. Files are stored in the private `deposit-proofs` Supabase Storage bucket, and the path and file name are saved on the transaction.
- Deposits stay pending until an admin approves or rejects them in `/admin/deposits`. Rejected deposits show the admin review note on the member transaction.
- The transactions page supports search, type and status filters, date range, sorting, pagination, and CSV export of matching rows.
- Crypto addresses are display-only and are not controlled by BMU. USDT and Bitcoin rates use live market pricing by default, with admin-managed fallback rates. Deposit QR codes are generated automatically from the wallet address unless an admin uploads a custom QR code. Do not send cryptocurrency to the displayed addresses.

## Identity verification

- KYC is required for local and international transfers. Deposits remain available without it.
- The KYC page is a seven-step wizard: Terms, Personal Details, Employment Information, Address, Next of Kin, Documents, and Review.
- Each Continue saves the current data and progress to `public.kyc_applications`. Members can leave and resume from the dashboard.
- Personal details are prefilled from the profile. Full name, email, and an existing date of birth stay read-only. If the profile has no date of birth, the Personal step collects it once and updates the profile.
- The state security number is stored in full in the KYC record, as requested for this project.
- Documents: Passport needs the photo page and a passport photograph or selfie. National ID and Driver's License need front and back. Files are stored in the private `kyc-documents` bucket, with PNG, JPG, or PDF up to 10 MB.
- Statuses: draft, pending, approved, rejected. A rejected application can be corrected and resubmitted on the same record. Pending and approved applications are read-only.
- The dashboard banner changes for not started, draft, pending, and rejected. Once approved, the banner disappears and the account card shows Identity Verified.
- Both transfer pages show a status-aware popup on entry while unverified. The transfer form is replaced by a locked panel with a CTA to verification.
- The server action and the `create_transfer` database trigger both reject transfers without an approved KYC, so the gate cannot be bypassed from the client.
- Admins review applications at `/admin/kyc`, including signed document previews and a Download all ZIP. Approval unlocks transfers. Rejection requires a reason and lets the member edit and resubmit.
- The admin console uses `public.review_kyc` through the authenticated admin session. The same function remains available as a SQL fallback:

```sql
-- Approve
select public.review_kyc(
  (select id from auth.users where email = 'member@bmubank.com'),
  'approve',
  null
);

-- Reject with a reason
select public.review_kyc(
  (select id from auth.users where email = 'member@bmubank.com'),
  'reject',
  'The uploaded document is expired.'
);
```

## Transfers and beneficiaries

- Local transfers go to external U.S. bank accounts. International transfers go by SWIFT wire.
- Wire Transfer is the only available international method. The other method cards are marked coming next.
- Transfers use a preview step, then an inline pending receipt.
- Both local and international transfers stay pending. The amount and fee are held from the available balance until approved.
- Transfers require an approved identity verification. Unverified members see the KYC popup and locked form.
- Local transfers are free. International wires cost $25. Both share a $250,000 daily limit, including fees and pending transfers, with a $100,000 cap per transfer.
- Every transfer requires the six-digit transaction PIN and uses the existing failed-attempt lockout.
- The ledger stores a beneficiary snapshot with the account last four. Saved beneficiaries keep the full details in a member-only table with row-level security.
- The local and international pages share Quick Transfer. The dashboard Quick Transfer panel shows up to three saved beneficiaries and links into the prefilled form.
- Admins approve or reject pending transfers at `/admin/transfers`. Approval settles the transfer. Rejection marks it failed, releases the hold, and shows the review note to the member.
- Pending transfers appear as On hold on the transactions page. Settling them clears the hold and counts them in money out. `bun run settle:transfer <reference>` remains a fallback for local approval.

## Project structure

```text
src/
  env.ts             public and private environment declarations
  hooks.server.ts    Supabase server client and session handling
  lib/
    actions/         small client-side actions
    components/      brand, layout, marketing, auth, dashboard, admin, deposit, transfer, kyc, seo, and UI components
    data/            typed content for services, rates, navigation, legal pages, countries, states, deposits, transfers, KYC options, and dashboard content
    server/          PIN helpers, ledger, transfers, KYC, admin queues, member management, deposit settings, and password reset helpers
    supabase/        browser Supabase client for Storage uploads
    utils/           currency, date, money, clipboard, transaction, transfer, KYC, admin queue, and formatting helpers
    types.ts         shared profile, ledger, deposit, beneficiary, transfer, KYC, and admin types
  routes/
    (marketing)/     public pages with the shared header and footer
    (auth)/          login, registration, PIN verification, and password reset screens
    (dashboard)/     signed-in dashboard shell, deposit wizard, transfer flows, KYC wizard, and ledger pages
    admin/           separate admin login, approvals queues, member management, and site/deposit settings
  routes/layout.css  design tokens and base styles
supabase/
  config.toml        local stack, ports, and auth settings
  migrations/        profiles, account numbers, member PINs, ledger, beneficiaries, KYC, admin roles, storage policies, row level security, and database functions
scripts/
  seed-user.mjs      creates the seed member, PIN, and ledger history
  seed-admin.mjs     creates the local admin account and grants the admin role
  ledger-seed.mjs    builds the seed member's 90-day transaction history
  settle-deposit.mjs fallback approval for a pending deposit
  settle-transfer.mjs fallback approval for a pending transfer
  local-env.mjs      reads local Supabase keys from the CLI
static/
  images/            photography used across the site
```

## Implementation notes

Login, registration, PIN verification, session handling, the dashboard shell, profile settings, password changes, PIN changes, sign out, the checking account ledger, pending deposits, pending transfers, proof uploads, saved beneficiaries, identity verification, the transactions table, the admin approvals console, member management, and deposit settings are backed by Supabase. Account numbers are generated and protected in Postgres. PINs are hashed with bcrypt and never stored in user metadata.

The deposit and transfer amounts, methods, review flows, holds, and settlements are stored as database records. KYC applications and document paths are stored in Postgres and the private KYC bucket. Admin reviews use authenticated database functions with reviewer audit fields. Member contact edits, role changes, PIN resets, manual ledger transactions, balance overrides, site contact details, deposit settings, and custom deposit QR codes use admin-checked database functions. Password resets are sent through Supabase Auth, and the member sets the new password on a dedicated page.

Live crypto rates come from the CoinGecko public API and are cached for one minute. If the provider is unavailable, the admin-managed fallback rates are used. No ACH, SWIFT, or blockchain transfer is performed.

The contact form shows an inline success state and does not send email.

Photography is sourced from Unsplash.
