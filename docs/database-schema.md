# DynamoDB records

First field is the string partition key. No sort keys. See openapi.yaml for types and enums. Question marks indicate fields omitted until applicable.

## Profiles

userId, name, role, accountStatus, createdAt, updatedAt

## Donations

donationId, donorId, itemName, category, quantity, availableQuantity, condition, collectionLocation, status, version, createdAt, updatedAt, receivedBy?, receivedAt?

## Requests

requestId, recipientId?, submittedBy, requestType, beneficiaryReference?, beneficiaryConsent?, category, quantity, remainingQuantity, deliveredQuantity, urgency, location, status, version, reviewedBy?, reviewedAt?, rejectionReason?, createdAt, updatedAt

## Allocations

allocationId, donationId, requestId, quantity, allocatedBy, status, allocatedAt, deliveredAt?

## Assignments

allocationId, volunteerId, requestId, quantity, status, assignedBy, assignedAt, acceptedAt?, updatedAt, confirmationMethod?, confirmedBy?, completedAt?

## Access patterns

UUID strings (Cognito sub for users, crypto.randomUUID for other IDs). Use UTC ISO timestamps, integer counters and version starting at 1. Store only category and status enums defined by OpenAPI. SELF has recipientId equal to submittedBy. Assisted omits recipientId and stores reference and consent. Set review fields together, rejectionReason on rejection, receipt fields on receipt, acceptedAt on acceptance and completion fields only on confirmation.

Use strongly consistent GetItem for authorization, edits and transaction snapshots. For small demo lists use Scan with Limit and ExclusiveStartKey. Apply server-side role filters before projection. Return items even when empty with nextCursor when LastEvaluatedKey exists. Encode only the last primary key as base64url JSON and validate key shape on decode. Never let cursor input override filters. Default 20, max 50. Never send unrestricted rows to browser for filtering.

Donations filter by donorId for donors. Inventory filters received lots with availableQuantity > 0. Requests filter by submittedBy outside admin. Assignments filter by volunteerId outside admin. Admin scans allocations and active volunteer profiles (project only userId and name). For history filter DELIVERED assignments and join allocationId → donationId and requestId using GetItem. Later add GSIs for donorId/createdAt, submittedBy/createdAt, volunteerId/assignedAt, role/accountStatus, requestId/allocatedAt, category/availableQuantity and status/completedAt. Scans and multi-page lists do not provide snapshot isolation.

V2 adds optional confirmedQuantity on Donations, initialized to zero. A fourth version-conditional Put in the existing confirmation transaction increments it with the request and records updatedAt. This avoids cross-owner joins for donor impact. For pre-V2 rows with historical deliveries, reconcile from DELIVERED allocations under a maintenance window before using cumulative reports. No live stack was identified here.
