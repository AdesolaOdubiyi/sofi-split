# SoFi Split — MVP Product Requirements Document

## 1. Product Overview

**SoFi Split** allows members to divide, track, and settle shared expenses directly within SoFi, including both existing transactions and expenses that will be charged in the future.

The product consists of three connected experiences:

1. **Split This** — create and settle a split from an existing SoFi transaction, manual expense, or receipt.
2. **Split Tracker** — maintain a persistent record of money owed, scheduled, partially settled, settled, disputed, or cancelled.
3. **Future Bill Split** — create and agree to shared expenses before the underlying transaction occurs, with participants choosing whether to manually pay or authorize automatic payment on the due date.

All three experiences use the same underlying split ledger and immutable audit history.

---

## 2. Problem Statement

SoFi members currently have no integrated way to:

- Split an existing transaction using SoFi's money movement ecosystem.
- See a persistent and trustworthy record of what they owe and what others owe them.
- Attach receipts, notes, and item-level details that establish why an amount is owed.
- Split an expense that has been agreed upon but has not yet been charged.
- Track changes, payments, cancellations, and disputes without previous activity being silently modified or deleted.

Existing splitting experiences generally begin after money has already changed hands. SoFi Split extends the concept to expenses across their entire lifecycle: **past, present, and future.**

---

## 3. MVP Goals

The MVP should demonstrate:

- SoFi-to-SoFi split creation and settlement.
- Splitting from an existing transaction, manual entry, or receipt.
- Item-level participant assignment.
- Automatic proportional tax and tip allocation.
- Receipt/photo attachment.
- Participant review and acceptance.
- Persistent Split Tracker.
- Immutable activity/audit history.
- Future-dated expense splitting.
- Manual or authorized automatic future payment.
- Cancellation and modification of future splits.
- Flexible reimbursement destinations such as SoFi Checking/Savings, Invest, Crypto, or credit payoff.
- A mocked external participant/bank experience representing future Plaid integration.

The MVP should prioritize demonstrating the complete product experience rather than implementing production financial infrastructure.

---

## 4. Non-Goals

The MVP does not require:

- Real Plaid integration.
- Real external bank transfers.
- Real SoFi ledger integration.
- Real investment or cryptocurrency transactions.
- Production-grade OCR.
- Production notification infrastructure.
- Multi-currency or international transfers.
- Recurring roommate-style ledgers.
- Automated dispute resolution.
- Automatic detection of externally cancelled reservations or bookings.
- Production financial authorization/compliance infrastructure.

These systems may be represented through mocked interactions where necessary for the demo.

---

# 5. Core Product Flows

## 5.1 Split This

A member can initiate a split from:

- An existing SoFi transaction.
- Manual expense entry.
- A receipt/photo.

The creator can:

- Select participants.
- Assign individual items to one or multiple participants.
- Add notes to individual items.
- Add a note to the overall split.
- Automatically distribute tax and tip proportionally.
- Review everyone's calculated share.
- Attach the original receipt or supporting image.
- Send payment requests.

Participants receive the request and can review:

- Merchant/event.
- Receipt.
- Assigned items.
- Tax/tip allocation.
- Notes.
- Total amount owed.

For an immediate split, accepting the request also initiates payment.

### Immediate Participant Flow

`Awaiting Acceptance → Settled`

If multiple participants exist, the overall SplitEvent can remain partially settled until everyone has paid.

Example:

- Participant A: Settled
- Participant B: Settled
- Participant C: Awaiting Acceptance
- Overall SplitEvent: Partially Paid

---

# 6. Split Tracker

Split Tracker is a persistent SoFi experience containing all shared expenses involving the member.

The tracker should clearly surface:

- Money owed to the member.
- Money the member owes.
- Future/scheduled obligations.
- Partially settled splits.
- Settled splits.
- Cancelled splits.
- Disputed splits.

Splits should be grouped by event or expense rather than appearing as disconnected payment requests.

Each SplitEvent should expose:

- Title/merchant.
- Participants.
- Original total.
- Member's share.
- Amount paid.
- Amount remaining.
- Due date, if applicable.
- Receipt/photo.
- Notes.
- Current status.
- Payment preference.
- Activity history.

---

# 7. Immutable Ledger and Activity History

The Split Tracker must maintain an immutable historical record.

**Immutable does not mean that a SplitEvent can never change.**

Instead:

> Existing historical actions cannot be silently edited, overwritten, or deleted.

Any meaningful change generates a new audit record.

Example:

- Aug 25, 3:14 PM — Alex created Dinner Split for $180.
- Aug 25, 3:16 PM — Jordan accepted a $60 share.
- Aug 25, 3:16 PM — Jordan paid $60.
- Aug 25, 3:22 PM — Alex changed Chris's share from $60 to $55.
- Aug 25, 3:22 PM — Chris's previous request was invalidated.
- Aug 25, 3:23 PM — Chris received an updated $55 request.

The system displays the latest valid state while preserving the complete historical sequence.

Settled payment records cannot be retroactively modified or deleted.

---

# 8. Editing Rules

Before a participant accepts a split, the creator may modify that participant's assigned amount or items.

If a material change is made after acceptance but before settlement:

1. The previous accepted request is invalidated.
2. The modification is recorded in the audit ledger.
3. The affected participant is notified.
4. The participant must accept the updated amount again.

Completed payments remain immutable.

Changes must never erase previous activity.

---

# 9. Future Bill Split

A creator can establish a shared expense before the underlying charge occurs.

Example:

> Airbnb NYC  
> Total: $1,200  
> Due: October 15  
> Jordan's share: $300

The creator provides:

- Expense/event title.
- Expected total.
- Participants.
- Participant shares.
- Due date.
- Optional receipt, reservation, confirmation, or supporting image.
- Optional notes.

Participants receive the future obligation immediately and can review it before accepting.

---

## 9.1 Future Split Payment Preferences

When accepting a future split, the participant chooses between two payment behaviors.

### Option A — Accept & Auto-Pay

The participant acknowledges their share and authorizes SoFi to automatically initiate payment on the specified due date.

Flow:

`Awaiting Acceptance → Scheduled (Auto-Pay) → Settled`

The Split Tracker clearly displays:

> $300 due October 15  
> Auto-Pay Enabled

### Option B — Accept & Pay Later

The participant acknowledges that the amount is correct but does not authorize automatic payment.

Flow:

`Awaiting Acceptance → Scheduled (Manual) → Awaiting Payment → Settled`

Before and on the due date, SoFi reminds the participant that payment is approaching.

The participant manually confirms payment when ready.

---

## 9.2 Future Split Notifications

Future splits should support notifications such as:

- Split created.
- Split modified.
- Split accepted.
- Seven days before payment.
- One day before payment.
- Payment due.
- Payment completed.
- Auto-Pay preference changed.
- Split cancelled.

Exact notification timing may be configurable in future versions.

---

# 10. Future Split Cancellation

Because SoFi may not know that an underlying external reservation or booking has been cancelled, the MVP allows the creator to manually cancel a future split.

Example:

A member creates an Airbnb split due October 15. The Airbnb reservation is later cancelled outside SoFi.

The creator can open the SplitEvent and select:

**Cancel Future Split**

Cancellation must:

- Change the SplitEvent status to `Cancelled`.
- Prevent future payment requests associated with the event.
- Cancel any Auto-Pay authorization associated specifically with that SplitEvent.
- Notify all participants.
- Preserve the SplitEvent and its history.
- Create an AuditEvent recording who cancelled it and when.

A cancelled SplitEvent is **not deleted** from the ledger.

---

## 10.1 Future Opportunity: External Cancellation Detection

A future version of SoFi Split could automatically detect when the underlying external expense is cancelled or materially changed.

Potential signals could include:

- Merchant/transaction information.
- Booking or merchant integrations.
- Reservation APIs.
- Receipt or confirmation intelligence.
- Other authorized external data sources.

SoFi could then prompt the creator to update/cancel the split or automatically synchronize it where appropriate.

This capability is explicitly outside the MVP.

---

# 11. Settlement and Reimbursement Destination

When money is returned to the original payer, SoFi can allow or suggest different destinations within the SoFi ecosystem.

Possible destinations include:

- Checking.
- Savings.
- SoFi Invest.
- Crypto.
- SoFi credit balance/payment.

For the MVP, these destinations may be represented through mocked interactions rather than actual financial transfers.

This experience demonstrates how splitting expenses can deepen engagement across SoFi products rather than functioning only as peer-to-peer cash movement.

---

# 12. External Participants

The core MVP flow prioritizes SoFi-to-SoFi participants.

The demo may additionally show a mocked external participant flow representing future Plaid integration.

Example:

`Add Participant → Non-SoFi Member → Connect External Bank → Mock Bank Selection → Connection Successful`

No actual Plaid API or external money movement is required.

The purpose of the flow is to demonstrate how SoFi Split could eventually support participants outside the SoFi ecosystem and potentially convert them into SoFi members.

---

# 13. Functional Requirements

| ID | Requirement |
|---|---|
| FR-1 | System shall allow split creation from an existing SoFi transaction, manual entry, or receipt/photo. |
| FR-2 | System shall allow a single item to be assigned to one or multiple participants. |
| FR-3 | System shall calculate proportional tax and tip based on participant item subtotals. |
| FR-4 | System shall support optional notes at the item and SplitEvent level. |
| FR-5 | System shall support attaching receipt/photo evidence to a SplitEvent. |
| FR-6 | System shall generate a unique SplitEvent visible to relevant participants. |
| FR-7 | Immediate split acceptance shall initiate settlement. |
| FR-8 | System shall support event-level statuses including pending, partially paid, settled, cancelled, and disputed. |
| FR-9 | System shall support future-dated SplitEvents where creation and payment dates differ. |
| FR-10 | Future-split participants shall be able to select Auto-Pay or Manual Payment when accepting. |
| FR-11 | System shall support scheduled reminders for future SplitEvents. |
| FR-12 | System shall allow Auto-Pay authorization to be disabled before payment occurs. |
| FR-13 | System shall allow creators to cancel future SplitEvents before settlement. |
| FR-14 | Cancelling a future SplitEvent shall invalidate its associated future Auto-Pay authorizations. |
| FR-15 | System shall preserve cancelled SplitEvents in activity history. |
| FR-16 | System shall support reimbursement destinations including cash accounts, Invest, Crypto, and credit payoff. |
| FR-17 | System shall support simulated instant SoFi-to-SoFi settlement. |
| FR-18 | Every meaningful state change shall generate an immutable AuditEvent containing timestamp and actor. |
| FR-19 | Material changes to an accepted but unsettled participant obligation shall invalidate the previous acceptance and require re-acceptance. |
| FR-20 | System shall validate that assigned subtotals, tax, and tip reconcile with the total transaction amount before the split is submitted. |

---

# 14. Split Calculation Rules

The system must ensure that:

`Item Subtotal + Tax + Tip = Transaction Total`

Tax and tip are distributed proportionally according to each participant's assigned item subtotal.

A single item may be shared by multiple participants.

All monetary calculations operate at cent-level precision.

Any unavoidable rounding remainder should be assigned deterministically so that participant shares always reconcile exactly to the transaction total.

The creator cannot submit a split containing unallocated or incorrectly allocated amounts without resolving the discrepancy.

---

# 15. Key Data Entities

## SplitEvent

- `id`
- `creator_id`
- `title`
- `total_amount`
- `source`
- `source_transaction_id` (nullable)
- `receipt_image_ref` (nullable)
- `created_at`
- `due_date` (nullable)
- `status`
- `note`

`due_date = null` represents an immediate split.

---

## SplitItem

- `id`
- `split_event_id`
- `description`
- `amount`
- `assigned_participant_ids[]`
- `note`

---

## Participant

- `id`
- `split_event_id`
- `user_id` or external contact reference
- `amount_owed`
- `amount_paid`
- `status`
- `payment_mode` (`immediate`, `manual_future`, `auto_future`)
- `accepted_at`
- `settled_at`

---

## PaymentRecord

- `id`
- `participant_id`
- `amount`
- `payout_method`
- `timestamp`
- `ledger_transaction_id`

For the demo, `ledger_transaction_id` may reference a mocked transaction.

---

## AuditEvent

- `id`
- `split_event_id`
- `actor_id`
- `action`
- `timestamp`
- `metadata`

AuditEvents are append-only.

They represent actions such as:

- Created.
- Accepted.
- Modified.
- Payment preference changed.
- Paid.
- Auto-Pay authorized.
- Auto-Pay disabled.
- Disputed.
- Cancelled.

---

# 16. State Model

### Immediate Participant

`Awaiting Acceptance → Settled`

### Future Participant — Auto-Pay

`Awaiting Acceptance → Scheduled (Auto-Pay) → Settled`

### Future Participant — Manual

`Awaiting Acceptance → Scheduled (Manual) → Awaiting Payment → Settled`

### SplitEvent

Depending on participant states:

`Pending → Partially Paid → Settled`

Additional terminal/exception states:

- `Cancelled`
- `Disputed`

Every transition generates an AuditEvent.

---

# 17. Key Screens / Product Surfaces

The MVP should demonstrate the following primary surfaces:

### SoFi Home / Transaction Feed

Existing transaction with contextual **Split This** action.

### Transaction Detail

Transaction information and entry point into split creation.

### Split Creation

Participants, receipt, items, assignments, tax/tip, notes, and calculated totals.

### Split Review

Final participant breakdown before sending requests.

### Participant Request

Receipt, assigned items, calculated share, notes, and acceptance/payment action.

### Split Tracker

Sections for:

- Owed to You
- You Owe
- Scheduled
- Settled

### Split Event Detail

Full event information, participant statuses, receipt, payment information, and immutable activity history.

### Future Split Creation

Expected expense, amount, participants, due date, supporting evidence, and notes.

### Future Split Acceptance

Participant chooses:

- **Accept & Auto-Pay**
- **Accept & Pay Later**

### Settlement Destination

Checking/Savings, Invest, Crypto, or credit payoff.

### External Participant Flow

Mocked bank/Plaid-style connection experience.

---

# 18. Demo Golden Path

The primary demo should prioritize one complete immediate-split experience.

### Immediate Split

1. Member opens SoFi.
2. Member selects a recent restaurant transaction.
3. Member taps **Split This**.
4. Receipt/items are displayed.
5. Member selects participants.
6. Member assigns items.
7. Shared items are assigned to multiple participants.
8. Tax/tip is automatically prorated.
9. Member reviews the final breakdown.
10. Payment requests are sent.
11. Participant reviews their receipt/items.
12. Participant accepts and pays.
13. Split Tracker updates.
14. Event becomes partially or fully settled.
15. Immutable activity history shows the actions.
16. Recipient is shown options for where to direct the returned money.

### Secondary Demo: Future Split

1. Member creates an upcoming Airbnb expense.
2. Member specifies total, participants, receipt/confirmation, and future due date.
3. Participant receives the future split.
4. Participant reviews their obligation.
5. Participant chooses **Accept & Auto-Pay** or **Accept & Pay Later**.
6. Split Tracker displays the scheduled obligation.
7. Demo optionally shows the creator cancelling the future split.
8. Event changes to `Cancelled`, associated Auto-Pay is invalidated, participants are notified, and the immutable activity history remains visible.

---

# 19. MVP Demo Assumptions

Because this is a rapid product prototype, the following systems may be mocked:

- Authentication/user accounts.
- SoFi transaction data.
- SoFi-to-SoFi money movement.
- Auto-Pay execution.
- Investment/Crypto/Credit settlement.
- Plaid/external bank connections.
- Push notifications.
- Receipt OCR.
- Merchant information.

Receipt parsing may use predefined data after the user uploads or selects a receipt image.

Financial actions may update application state without moving real money.

The demo should prioritize believable product interactions, state transitions, visual polish, and end-to-end storytelling over production infrastructure.

---

# 20. Edge Cases

The MVP should account for the following product behaviors:

- Participant disputes an assigned amount.
- Creator modifies an amount before acceptance.
- Creator modifies an accepted but unsettled amount.
- Some participants settle while others have not responded.
- Future participant disables Auto-Pay.
- Creator cancels a future SplitEvent.
- Underlying external reservation is cancelled but SoFi has not detected it.
- Future payment reaches its due date with insufficient funds.
- Participant is not a SoFi member.
- Receipt total does not reconcile with assigned items.
- Rounding produces a one-cent remainder.

Complex automated resolution is not required. The demo only needs coherent user-facing states for these situations.

---

# 21. Future Opportunities

Potential post-MVP capabilities include:

- Real Plaid Transfer integration.
- Automatic external booking/expense cancellation detection.
- Automatic synchronization when reservation totals change.
- Production receipt OCR.
- Recurring shared expenses.
- More sophisticated disputes.
- Intelligent reminder timing.
- Smart suggestions based on transaction context.
- Broader SoFi product cross-sell and reimbursement automation.
- Non-member payment requests as a SoFi acquisition channel.

---

# 22. Success Metrics

If launched, success could be evaluated through:

- Monthly active Split users / total SoFi members.
- Number of SplitEvents created per active user.
- Split-to-settlement time.
- Split Tracker open rate.
- Percentage of requests accepted.
- Percentage of future splits settled by their due date.
- Auto-Pay adoption for future splits.
- Percentage of reimbursements directed toward Invest, Crypto, Savings, or credit payoff.
- Split dispute/cancellation rate.
- Non-member conversion from external payment requests.
- Repeat usage after a member's first SplitEvent.

---

## MVP Product Principle

**The prototype should prove the behavior, not reproduce banking infrastructure.**

The core experience to demonstrate is:

> **Create → Agree → Track → Settle → Remember**

SoFi Split should make shared expenses feel like a native financial object inside SoFi, whether the expense happened yesterday, happened today, or will happen two months from now.