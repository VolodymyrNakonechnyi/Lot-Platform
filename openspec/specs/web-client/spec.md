# web-client Specification

## Purpose

The buyer and seller web app in `apps/client`: catalog, lot page, bidding and the session header.

## Requirements

### Requirement: Catalog page

The client SHALL show published lots at `/` as cards with category, name, current price, bid count and time left, with category chips that filter the list, and SHALL refresh the list at least every 30 seconds.

#### Scenario: Filter by category

- **WHEN** a visitor selects the "Collectibles" chip
- **THEN** only lots of that category are shown

### Requirement: Lot page and bidding

The client SHALL show a lot at `/lots/:id` with its price panel and a bid form that suggests the minimum amount. The form SHALL be replaced by a sign-in link for visitors, by a notice for the seller of the lot, and by a closed notice when the lot is not open for bids. Server errors MUST be shown next to the form.

#### Scenario: Visitor opens a lot

- **WHEN** a visitor without a session opens a published lot
- **THEN** the page shows "Sign in to bid" instead of the form

#### Scenario: Successful bid

- **WHEN** a signed-in buyer places a valid bid
- **THEN** the price panel and the catalog card show the new price without a page reload

### Requirement: Session awareness

The header SHALL show the signed-in user's name with a sign-out action, or a sign-in link; signing in SHALL return the user to the catalog.

#### Scenario: Sign in

- **WHEN** a user signs in with valid credentials and no second factor
- **THEN** the user lands on `/` and the header shows their name
