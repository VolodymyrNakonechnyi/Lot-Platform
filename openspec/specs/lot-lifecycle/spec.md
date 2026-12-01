# lot-lifecycle Specification

## Purpose

Defines the statuses of a lot and who may move it between them. The rules are implemented by the State pattern in `apps/api/src/lots/state`, where `LotContext` delegates every action to the class of the current status.

## Requirements

### Requirement: Lot statuses

The system SHALL keep every lot in exactly one of the statuses `draft`, `pending`, `published`, `rejected`, `reserved`, `sold`, `expired`, `cancelled` or `blocked` (`LOT_STATUS` in `@app/contracts`).

#### Scenario: New lot defaults to draft

- **WHEN** a seller creates a lot without a status
- **THEN** the lot is stored with status `draft`

#### Scenario: Lot created for review

- **WHEN** a seller creates a lot with status `pending`
- **THEN** the lot is inserted as `draft` and immediately submitted, ending in `pending`

### Requirement: Allowed transitions

The system SHALL allow only these transitions: draft → pending (submit), draft → cancelled (cancel), pending → published (approve), pending → rejected (reject), rejected → pending (submit), published → blocked (block), published → cancelled (cancel, only without bids), blocked → draft (unblock), published → reserved, published → expired and reserved → sold (system). Any other transition MUST fail with HTTP 409.

#### Scenario: Forbidden transition

- **WHEN** an administrator approves a lot in status `draft`
- **THEN** the API responds 409 and the status stays `draft`

#### Scenario: Cancel a published lot with bids

- **WHEN** the seller cancels a `published` lot that already has bids
- **THEN** the API responds 409 and the lot stays `published`

### Requirement: Compare-and-set status changes

Every status change MUST be written as a compare-and-set (`UPDATE … WHERE id = :id AND status = :from`) through `LotStatusStore.changeStatus`, so two concurrent actions cannot both succeed.

#### Scenario: Concurrent approve and reject

- **WHEN** two administrators approve and reject the same `pending` lot at the same time
- **THEN** exactly one action succeeds and the other responds 409

### Requirement: Ownership of seller actions

Editing, submitting, cancelling and deleting a lot SHALL be allowed only to its seller or to an administrator.

#### Scenario: Another user edits a lot

- **WHEN** a user who is not the seller sends `PUT /lots/:id`
- **THEN** the API responds 403
