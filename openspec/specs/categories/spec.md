# categories Specification

## Purpose

The category tree and the typed attributes a lot in each category can carry.

## Requirements

### Requirement: Public category list

`GET /categories` and `GET /categories/:id` SHALL be public; the single category response includes its attributes and options.

#### Scenario: Unknown category

- **WHEN** a visitor requests a category id that does not exist
- **THEN** the API responds 404

### Requirement: Administrative changes

Creating, replacing and deleting categories SHALL require the admin role. A category slug MUST match `^[a-z0-9]+(-[a-z0-9]+)*$`.

#### Scenario: Invalid slug

- **WHEN** an administrator creates a category with slug "Phones & Tablets"
- **THEN** the API responds 400 with `invalid_slug`

### Requirement: Attribute keys per category

An attribute key SHALL be unique within its category; two categories MAY use the same key.

#### Scenario: Same key in two categories

- **WHEN** categories "Phones" and "Laptops" both define the attribute key `brand`
- **THEN** both categories are stored
