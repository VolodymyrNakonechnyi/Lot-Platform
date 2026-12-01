# lot-catalog Specification

## Purpose

Public read access to lots for buyers: the catalog list and the lot page.

## Requirements

### Requirement: Public catalog

`GET /lots` SHALL be public and return only `published` lots as `lotSummarySchema` items (name, category, seller, current price, bid count, dates, cover image), newest first, at most `limit` items (1–100, default 50), optionally filtered by `categoryId`.

#### Scenario: Catalog hides moderation states

- **WHEN** an anonymous visitor requests `GET /lots`
- **THEN** the response contains no lots in `pending`, `blocked` or `rejected`

#### Scenario: Category filter

- **WHEN** a visitor requests `GET /lots?categoryId=2`
- **THEN** every returned lot belongs to category 2

### Requirement: Lot details

`GET /lots/:id` SHALL be public and return `lotDetailsSchema` with images, attributes, delivery options, current price and bid count; unknown ids MUST respond 404.

#### Scenario: Unknown lot

- **WHEN** a visitor requests a lot id that does not exist
- **THEN** the API responds 404 "Lot not found"

### Requirement: Current price

The current price of a lot SHALL be the highest bid amount, or `startPrice` when there are no bids.

#### Scenario: Lot without bids

- **WHEN** a published lot has no bids
- **THEN** `currentPrice` equals `startPrice` and `bidCount` is 0
