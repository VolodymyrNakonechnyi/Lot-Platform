# lot-moderation Specification

## Purpose

Administrative review of lots before and after publication.

## Requirements

### Requirement: Moderation queue

`GET /lots/moderation` SHALL be available only to administrators and return lot summaries in any status, filtered by `status` and `categoryId`, newest first.

#### Scenario: Non-admin requests the queue

- **WHEN** a signed-in user without the admin role requests `GET /lots/moderation`
- **THEN** the API responds 403

#### Scenario: Anonymous request

- **WHEN** a request without a session asks for the queue
- **THEN** the API responds 401

### Requirement: Moderation actions

Administrators SHALL approve or reject `pending` lots, block `published` lots and unblock `blocked` lots through `POST /lots/:id/{approve|reject|block|unblock}`; each action follows the lot-lifecycle transitions.

#### Scenario: Approve a pending lot

- **WHEN** an administrator approves a `pending` lot
- **THEN** the lot becomes `published` and appears in the public catalog
