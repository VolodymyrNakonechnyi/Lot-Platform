## MODIFIED Requirements

### Requirement: Attribute keys per category

An attribute key SHALL be unique within its category; two categories MAY use the same key. A duplicate key inside one category MUST be rejected with HTTP 409 `attribute_key_taken`.

#### Scenario: Same key in two categories

- **WHEN** categories "Phones" and "Laptops" both define the attribute key `brand`
- **THEN** both categories are stored

#### Scenario: Duplicate key in one category

- **WHEN** an administrator saves a category with two attributes whose key is `brand`
- **THEN** the API responds 409 with `attribute_key_taken`
