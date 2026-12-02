## MODIFIED Requirements

### Requirement: Admin-only access

The console SHALL show its own sign-in form to visitors without a session and a "No access" notice with an account switch to users who may not moderate. Administrators and moderators SHALL get in; the Categories screen SHALL be shown to administrators only.

#### Scenario: Regular user signs in

- **WHEN** a user with role `user` signs in to the console
- **THEN** the console shows "No access" and no lot data is requested

#### Scenario: Moderator signs in

- **WHEN** a user with role `moderator` signs in to the console
- **THEN** the console shows the moderation screen and no Categories tab
