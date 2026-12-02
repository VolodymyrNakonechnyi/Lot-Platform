# lot-moderation Specification

## Purpose

Administrative review of lots before and after publication.

## Requirements

### Requirement: Moderation queue

`GET /lots/moderation` SHALL be available to administrators and moderators and return lot summaries in any status, filtered by `status` and `categoryId`, newest first.

#### Scenario: Moderator requests the queue

- **WHEN** a user with role `moderator` requests `GET /lots/moderation`
- **THEN** the API responds 200 with the lot summaries

#### Scenario: Non-admin requests the queue

- **WHEN** a signed-in user with role `user` requests `GET /lots/moderation`
- **THEN** the API responds 403

#### Scenario: Anonymous request

- **WHEN** a request without a session asks for the queue
- **THEN** the API responds 401

### Requirement: Moderation actions

Administrators and moderators SHALL approve or reject `pending` lots, block `published` lots and unblock `blocked` lots through `POST /lots/:id/{approve|reject|block|unblock}`; each action follows the lot-lifecycle transitions. The API SHALL pass the acting user to the action and refuse it with 403 when that user is the seller of the lot.

#### Scenario: Approve a pending lot

- **WHEN** an administrator approves a `pending` lot
- **THEN** the lot becomes `published` and appears in the public catalog

#### Scenario: Moderator approves a pending lot

- **WHEN** a moderator approves a `pending` lot
- **THEN** the lot becomes `published` and appears in the public catalog

#### Scenario: Moderator cannot moderate own lot

- **WHEN** a moderator who is the seller of a `pending` lot approves or rejects it
- **THEN** the API responds 403 and the lot stays `pending`
