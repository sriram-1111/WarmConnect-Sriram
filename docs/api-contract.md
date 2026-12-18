# WarmConnect HTTP v1

openapi.yaml governs. Bearer Cognito access token except health. All fields required unless marked ?. Objects reject extra keys. Each example shows the permitted response projection. Lists accept optional limit (1–50, default 20) and opaque cursor. Missing nextCursor ends pagination.

400 INVALID_INPUT, 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT (state, duplicate, stock or version), 500 INTERNAL. Example Lambda error `{"error":{"code":"CONFLICT","message":"Insufficient stock"}}`. Gateway token failures may use its own message.

## GET /health

Public.

No body.

200 Health

```json
{
  "data": {
    "status": "ok"
  }
}
```

## GET /me

DONOR, RECIPIENT, VOLUNTEER, NGO_ADMIN. Own active profile.

No body.

200 Profile

```json
{
  "data": {
    "userId": "00000000-0000-4000-8000-000000000001",
    "name": "Mira Demo",
    "role": "DONOR",
    "accountStatus": "ACTIVE",
    "createdAt": "2026-01-12T08:30:00Z",
    "updatedAt": "2026-01-12T08:30:00Z"
  }
}
```

## POST /me/onboard

Verified subject without profile. Create once. DONOR or RECIPIENT only.

Body

```json
{"name": "Mira Demo", "role": "DONOR"}
```

201 Profile

```json
{
  "data": {
    "userId": "00000000-0000-4000-8000-000000000001",
    "name": "Mira Demo",
    "role": "DONOR",
    "accountStatus": "ACTIVE",
    "createdAt": "2026-01-12T08:30:00Z",
    "updatedAt": "2026-01-12T08:30:00Z"
  }
}
```

## GET /donations

DONOR, NGO_ADMIN. Donor sees own only. Admin sees all.

No body.

200 Donation

```json
{
  "data": {
    "items": [
      {
        "donationId": "00000000-0000-4000-8000-000000000005",
        "donorId": "00000000-0000-4000-8000-000000000001",
        "itemName": "Fleece blankets",
        "category": "BLANKET",
        "quantity": 15,
        "availableQuantity": 10,
        "condition": "GOOD",
        "collectionLocation": "North centre",
        "status": "PARTIALLY_ALLOCATED",
        "version": 3,
        "createdAt": "2026-01-12T08:30:00Z",
        "updatedAt": "2026-01-12T08:30:00Z",
        "receivedBy": "00000000-0000-4000-8000-000000000004",
        "receivedAt": "2026-01-12T08:30:00Z"
      }
    ]
  }
}
```

## POST /donations

DONOR.

Body

```json
{"itemName": "Fleece blankets", "category": "BLANKET", "quantity": 15, "condition": "GOOD", "collectionLocation": "North centre"}
```

201 Donation

```json
{
  "data": {
    "itemName": "Fleece blankets",
    "category": "BLANKET",
    "quantity": 15,
    "condition": "GOOD",
    "collectionLocation": "North centre",
    "donationId": "00000000-0000-4000-8000-000000000005",
    "donorId": "00000000-0000-4000-8000-000000000001",
    "status": "SUBMITTED",
    "availableQuantity": 0,
    "version": 1,
    "createdAt": "2026-01-12T08:30:00Z",
    "updatedAt": "2026-01-12T08:30:00Z"
  }
}
```

## POST /donations/{id}/receive

NGO_ADMIN.

No body.

200 Donation

```json
{
  "data": {
    "donationId": "00000000-0000-4000-8000-000000000005",
    "donorId": "00000000-0000-4000-8000-000000000001",
    "itemName": "Fleece blankets",
    "category": "BLANKET",
    "quantity": 15,
    "availableQuantity": 15,
    "condition": "GOOD",
    "collectionLocation": "North centre",
    "status": "AVAILABLE",
    "version": 2,
    "createdAt": "2026-01-12T08:30:00Z",
    "updatedAt": "2026-01-12T08:30:00Z",
    "receivedBy": "00000000-0000-4000-8000-000000000004",
    "receivedAt": "2026-01-12T08:30:00Z"
  }
}
```

## GET /requests

RECIPIENT, VOLUNTEER, NGO_ADMIN. Admin sees all. Others only their submissions.

No body.

200 Request

```json
{
  "data": {
    "items": [
      {
        "requestId": "00000000-0000-4000-8000-000000000006",
        "recipientId": "00000000-0000-4000-8000-000000000002",
        "submittedBy": "00000000-0000-4000-8000-000000000002",
        "requestType": "SELF",
        "category": "BLANKET",
        "quantity": 12,
        "remainingQuantity": 7,
        "deliveredQuantity": 5,
        "urgency": "HIGH",
        "location": "East shelter",
        "status": "PARTIALLY_ALLOCATED",
        "version": 4,
        "createdAt": "2026-01-12T08:30:00Z",
        "updatedAt": "2026-01-12T08:30:00Z",
        "reviewedBy": "00000000-0000-4000-8000-000000000004",
        "reviewedAt": "2026-01-12T08:30:00Z"
      },
      {
        "requestId": "00000000-0000-4000-8000-000000000011",
        "submittedBy": "00000000-0000-4000-8000-000000000003",
        "requestType": "VOLUNTEER_ASSISTED",
        "beneficiaryConsent": true,
        "beneficiaryReference": "Shelter B-14",
        "category": "JACKET",
        "quantity": 2,
        "remainingQuantity": 2,
        "deliveredQuantity": 0,
        "urgency": "MEDIUM",
        "location": "West shelter",
        "status": "PENDING",
        "version": 1,
        "createdAt": "2026-01-12T08:30:00Z",
        "updatedAt": "2026-01-12T08:30:00Z"
      }
    ]
  }
}
```

## POST /requests

RECIPIENT, VOLUNTEER. Recipient SELF only. Volunteer assisted only with consent true.

Volunteer body `{"requestType": "VOLUNTEER_ASSISTED", "category": "JACKET", "quantity": 2, "urgency": "MEDIUM", "location": "West shelter", "beneficiaryConsent": true, "beneficiaryReference": "Shelter B-14"}`

Body

```json
{"requestType": "SELF", "category": "BLANKET", "quantity": 12, "urgency": "HIGH", "location": "East shelter"}
```

201 Request

```json
{
  "data": {
    "requestType": "SELF",
    "category": "BLANKET",
    "quantity": 12,
    "urgency": "HIGH",
    "location": "East shelter",
    "recipientId": "00000000-0000-4000-8000-000000000002",
    "submittedBy": "00000000-0000-4000-8000-000000000002",
    "requestId": "00000000-0000-4000-8000-000000000006",
    "status": "PENDING",
    "version": 1,
    "remainingQuantity": 12,
    "deliveredQuantity": 0,
    "createdAt": "2026-01-12T08:30:00Z",
    "updatedAt": "2026-01-12T08:30:00Z"
  }
}
```

## POST /requests/{id}/approve

NGO_ADMIN.

No body.

200 Request

```json
{
  "data": {
    "requestId": "00000000-0000-4000-8000-000000000006",
    "recipientId": "00000000-0000-4000-8000-000000000002",
    "submittedBy": "00000000-0000-4000-8000-000000000002",
    "requestType": "SELF",
    "category": "BLANKET",
    "quantity": 12,
    "remainingQuantity": 12,
    "deliveredQuantity": 0,
    "urgency": "HIGH",
    "location": "East shelter",
    "status": "APPROVED",
    "version": 2,
    "createdAt": "2026-01-12T08:30:00Z",
    "updatedAt": "2026-01-12T08:30:00Z",
    "reviewedBy": "00000000-0000-4000-8000-000000000004",
    "reviewedAt": "2026-01-12T08:30:00Z"
  }
}
```

## POST /requests/{id}/reject

NGO_ADMIN.

Body

```json
{"rejectionReason": "Duplicate request"}
```

200 Request

```json
{
  "data": {
    "requestId": "00000000-0000-4000-8000-000000000006",
    "recipientId": "00000000-0000-4000-8000-000000000002",
    "submittedBy": "00000000-0000-4000-8000-000000000002",
    "requestType": "SELF",
    "category": "BLANKET",
    "quantity": 12,
    "remainingQuantity": 12,
    "deliveredQuantity": 0,
    "urgency": "HIGH",
    "location": "East shelter",
    "status": "REJECTED",
    "version": 2,
    "createdAt": "2026-01-12T08:30:00Z",
    "updatedAt": "2026-01-12T08:30:00Z",
    "reviewedBy": "00000000-0000-4000-8000-000000000004",
    "reviewedAt": "2026-01-12T08:30:00Z",
    "rejectionReason": "Duplicate request"
  }
}
```

## GET /inventory

NGO_ADMIN. One row per received lot with stock.

No body.

200 Stock

```json
{
  "data": {
    "items": [
      {
        "donationId": "00000000-0000-4000-8000-000000000005",
        "itemName": "Fleece blankets",
        "category": "BLANKET",
        "availableQuantity": 10
      }
    ]
  }
}
```

## GET /allocations

NGO_ADMIN.

No body.

200 Allocation

```json
{
  "data": {
    "items": [
      {
        "allocationId": "00000000-0000-4000-8000-000000000007",
        "donationId": "00000000-0000-4000-8000-000000000005",
        "requestId": "00000000-0000-4000-8000-000000000006",
        "quantity": 5,
        "allocatedBy": "00000000-0000-4000-8000-000000000004",
        "status": "DELIVERED",
        "allocatedAt": "2026-01-12T08:30:00Z",
        "deliveredAt": "2026-01-12T08:30:00Z"
      }
    ]
  }
}
```

## POST /allocations

NGO_ADMIN. Reuse client UUID on retry. Duplicate returns 409.

Body

```json
{"allocationId": "00000000-0000-4000-8000-000000000007", "donationId": "00000000-0000-4000-8000-000000000005", "requestId": "00000000-0000-4000-8000-000000000006", "quantity": 5}
```

201 Allocation

```json
{
  "data": {
    "allocationId": "00000000-0000-4000-8000-000000000007",
    "donationId": "00000000-0000-4000-8000-000000000005",
    "requestId": "00000000-0000-4000-8000-000000000006",
    "quantity": 5,
    "allocatedBy": "00000000-0000-4000-8000-000000000004",
    "allocatedAt": "2026-01-12T08:30:00Z",
    "status": "ALLOCATED"
  }
}
```

## GET /volunteers

NGO_ADMIN. Active volunteers only.

No body.

200 Volunteer

```json
{
  "data": {
    "items": [
      {
        "userId": "00000000-0000-4000-8000-000000000003",
        "name": "Anu Demo"
      }
    ]
  }
}
```

## GET /assignments

VOLUNTEER, NGO_ADMIN. Volunteer sees own only. Admin sees all.

No body.

200 Assignment

```json
{
  "data": {
    "items": [
      {
        "allocationId": "00000000-0000-4000-8000-000000000007",
        "requestId": "00000000-0000-4000-8000-000000000006",
        "volunteerId": "00000000-0000-4000-8000-000000000003",
        "quantity": 5,
        "status": "DELIVERED",
        "assignedBy": "00000000-0000-4000-8000-000000000004",
        "assignedAt": "2026-01-12T08:30:00Z",
        "acceptedAt": "2026-01-12T08:30:00Z",
        "updatedAt": "2026-01-12T08:30:00Z",
        "confirmationMethod": "IN_PERSON",
        "confirmedBy": "00000000-0000-4000-8000-000000000004",
        "completedAt": "2026-01-12T08:30:00Z"
      }
    ]
  }
}
```

## POST /assignments

NGO_ADMIN.

Body

```json
{"allocationId": "00000000-0000-4000-8000-000000000007", "volunteerId": "00000000-0000-4000-8000-000000000003"}
```

201 Assignment

```json
{
  "data": {
    "allocationId": "00000000-0000-4000-8000-000000000007",
    "requestId": "00000000-0000-4000-8000-000000000006",
    "volunteerId": "00000000-0000-4000-8000-000000000003",
    "quantity": 5,
    "assignedBy": "00000000-0000-4000-8000-000000000004",
    "assignedAt": "2026-01-12T08:30:00Z",
    "updatedAt": "2026-01-12T08:30:00Z",
    "status": "ASSIGNED"
  }
}
```

## PATCH /assignments/{id}/status

VOLUNTEER. Assigned volunteer only. id is allocationId.

Body

```json
{"status": "ACCEPTED"}
```

200 Assignment

```json
{
  "data": {
    "allocationId": "00000000-0000-4000-8000-000000000007",
    "requestId": "00000000-0000-4000-8000-000000000006",
    "volunteerId": "00000000-0000-4000-8000-000000000003",
    "quantity": 5,
    "assignedBy": "00000000-0000-4000-8000-000000000004",
    "assignedAt": "2026-01-12T08:30:00Z",
    "updatedAt": "2026-01-12T08:30:00Z",
    "status": "ACCEPTED",
    "acceptedAt": "2026-01-12T08:30:00Z"
  }
}
```

## POST /assignments/{id}/confirm

NGO_ADMIN. id is allocationId. Repeat returns 409.

Body

```json
{"confirmationMethod": "IN_PERSON"}
```

200 Assignment

```json
{
  "data": {
    "allocationId": "00000000-0000-4000-8000-000000000007",
    "requestId": "00000000-0000-4000-8000-000000000006",
    "volunteerId": "00000000-0000-4000-8000-000000000003",
    "quantity": 5,
    "status": "DELIVERED",
    "assignedBy": "00000000-0000-4000-8000-000000000004",
    "assignedAt": "2026-01-12T08:30:00Z",
    "acceptedAt": "2026-01-12T08:30:00Z",
    "updatedAt": "2026-01-12T08:30:00Z",
    "confirmationMethod": "IN_PERSON",
    "confirmedBy": "00000000-0000-4000-8000-000000000004",
    "completedAt": "2026-01-12T08:30:00Z"
  }
}
```

## GET /history

NGO_ADMIN. Confirmed deliveries only.

No body.

200 History

```json
{
  "data": {
    "items": [
      {
        "allocationId": "00000000-0000-4000-8000-000000000007",
        "requestId": "00000000-0000-4000-8000-000000000006",
        "quantity": 5,
        "completedAt": "2026-01-12T08:30:00Z",
        "volunteerId": "00000000-0000-4000-8000-000000000003",
        "donationId": "00000000-0000-4000-8000-000000000005",
        "category": "BLANKET"
      }
    ]
  }
}
```

## Field rules and examples

The examples above are independent snapshots. For path examples replace {id} with the corresponding donationId, requestId or allocationId UUID. All POST and PATCH body fields in the applicable example are required. No additional client fields are accepted. Use JSON Content-Type. Optional response fields are marked with ? in database-schema.md. Omit absent fields. For a paginated example send GET /donations?limit=1 then GET /donations?limit=1&cursor=VALUE with the URL-encoded data.nextCursor. Pages include only the authorized items projection. Generic error codes above apply to Lambda responses. The API client throws with status and error fields for non-success.

All IDs including actors are UUIDs. Use UTC date-time strings, nonblank text up to 120 characters and quantities from 1 through 1000000. Counters can reach zero. Categories BLANKET, JACKET, SWEATER. Condition NEW, GOOD, FAIR. Urgency LOW, MEDIUM, HIGH. See state-transitions.md for allowed changes. Confirmation methods IN_PERSON and PHONE record the admin's verification method without storing a number. Phone ownership is never required.

Active GET /assignments rows include category, collectionLocation and deliveryLocation, joined after volunteer filtering. These optional fields are omitted on delivery and on mutation responses. They never include beneficiary details.

Donation responses optionally include confirmedQuantity, the integer number of units from that lot confirmed by staff since tracking began. For example a received lot of 15 with 10 available and 5 confirmed has no units still out for delivery. No recipient identity or destination is returned to a donor.

POST /requests and POST /donations accept an optional Idempotency-Key UUID header. Keep the same key for retries of one form. The subject and key identify a single submission per resource type. A repeated key returns 409 with no second record. Omitting the key creates a new UUID. Allocation still uses allocationId in the body.
