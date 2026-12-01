# lot-images Specification

## Purpose

Sellers upload lot photos straight from the browser to S3-compatible storage (MinIO locally, S3 or R2 in production). The API only signs short-lived upload URLs; the files are served from `CDN_BASE_URL` and stored on the lot as plain URLs.

## Requirements

### Requirement: Signed upload URL

`POST /uploads/lot-images` SHALL require a session, accept `contentType` (image/jpeg, image/png or image/webp) and `size` (1 byte – 10 MiB), and return a presigned PUT URL valid for 5 minutes, the object key under `lots/uploads/<userId>/`, the public URL under `CDN_BASE_URL`, and the headers the upload must send. Content type and length MUST be part of the signature.

#### Scenario: Seller asks for an upload URL

- **WHEN** a signed-in user posts `{ "contentType": "image/png", "size": 4746 }`
- **THEN** the API responds 201 with `method: PUT`, an `uploadUrl` that expires in 300 seconds and a `publicUrl` that starts with `CDN_BASE_URL`

#### Scenario: Anonymous request

- **WHEN** a request without a session asks for an upload URL
- **THEN** the API responds 401

#### Scenario: Unsupported type

- **WHEN** a user asks to upload `image/gif`
- **THEN** the API responds 400 with `unsupported_image_type`

### Requirement: Upload matches the signature

The storage SHALL accept the PUT only with the signed content type and exact length; any other body MUST be rejected with 403.

#### Scenario: Different file size

- **WHEN** the browser uploads a body whose length differs from the signed `size`
- **THEN** the storage responds 403 and nothing is stored

### Requirement: Public delivery

An uploaded image SHALL be readable without credentials at its `publicUrl`, and that URL is what the client sends in `images[].url` when creating or updating a lot.

#### Scenario: Image appears on the lot

- **WHEN** a seller uploads a photo and creates a lot with its `publicUrl`
- **THEN** the catalog card and the lot page show the photo
