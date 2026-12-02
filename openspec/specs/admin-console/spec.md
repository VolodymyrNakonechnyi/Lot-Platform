# admin-console Specification

## Purpose

The back-office app in `apps/admin`, served on its own origin (`ADMIN_ORIGIN`).

## Requirements

### Requirement: Admin-only access

The console SHALL show its own sign-in form to visitors without a session and a "No access" notice with an account switch to users who may not moderate. Administrators and moderators SHALL get in; the Categories screen SHALL be shown to administrators only.

#### Scenario: Regular user signs in

- **WHEN** a user with role `user` signs in to the console
- **THEN** the console shows "No access" and no lot data is requested

#### Scenario: Moderator signs in

- **WHEN** a user with role `moderator` signs in to the console
- **THEN** the console shows the moderation screen and no Categories tab

### Requirement: Moderation screen

The console SHALL list lots from `GET /lots/moderation` with status tabs (pending, published, blocked, rejected, all) and offer only the actions allowed for each status; the list SHALL refresh after every action.

#### Scenario: Approve from the queue

- **WHEN** an administrator clicks approve on a pending lot
- **THEN** the lot leaves the pending tab and appears under published

### Requirement: Category management

The console SHALL list categories with their parent, create a category from name, optional slug (derived from the name when empty) and parent, and delete a category after confirmation.

#### Scenario: Slug derived from the name

- **WHEN** an administrator adds a category named "Board Games" with an empty slug
- **THEN** the category is created with slug `board-games`
