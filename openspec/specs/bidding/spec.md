# bidding Specification

## Purpose

Rules for placing bids on published lots and notifying the previous leader.

## Requirements

### Requirement: Bids only on open published lots

The system SHALL accept a bid (`POST /lots/:id/bids`) only when the lot is `published`, the current time is between `startDate` and `endDate`, and the bidder is signed in.

#### Scenario: Bid after the end date

- **WHEN** a user bids on a lot whose `endDate` has passed
- **THEN** the API responds 409 and no bid is stored

#### Scenario: Anonymous bid

- **WHEN** a request without a session posts a bid
- **THEN** the API responds 401

### Requirement: Seller cannot bid

The system MUST reject a bid from the seller of the lot with HTTP 403.

#### Scenario: Seller bids on own lot

- **WHEN** the seller posts a bid on their lot
- **THEN** the API responds 403 with the message "A seller cannot bid on their own lot"

### Requirement: Minimum amount

The first bid SHALL be at least `startPrice`; every next bid SHALL be at least the current leading amount plus `minBidStep`. Amounts MUST be compared as decimals, never as floating-point numbers.

#### Scenario: Bid below the step

- **WHEN** the leading bid is 22000.00 with step 1.00 and a user bids 22000.50
- **THEN** the API responds 409

#### Scenario: Valid next bid

- **WHEN** the leading bid is 3200.00 with step 1.00 and a user bids 3500.00
- **THEN** the bid is stored and the lot shows current price 3500.00 and one more bid

### Requirement: Serialized bidding

The check-and-insert of a bid MUST run in one transaction that locks the lot row (`FOR UPDATE`) and re-reads its status and dates inside the lock.

#### Scenario: Two bids at the same moment

- **WHEN** two users send valid bids for the same amount at the same time
- **THEN** exactly one is stored and the other responds 409

### Requirement: Outbid notification

When the leader changes to another user, the system SHALL notify the previous leader by e-mail through the event → queue → processor chain, outside the request path.

#### Scenario: Leader is outbid

- **WHEN** Marta leads and Ihor places a higher valid bid
- **THEN** a `notify-outbid` job is queued and Marta receives the outbid e-mail
