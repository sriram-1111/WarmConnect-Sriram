# Allowed transitions

- Donation starts SUBMITTED (zero available). Receipt → AVAILABLE. Allocation from AVAILABLE or PARTIALLY_ALLOCATED → PARTIALLY_ALLOCATED if stock remains, otherwise FULLY_ALLOCATED.
- Request starts PENDING → APPROVED or REJECTED. Allocation from APPROVED or PARTIALLY_ALLOCATED → PARTIALLY_ALLOCATED while demand remains unreserved, otherwise FULLY_ALLOCATED. Confirmation keeps current state until deliveredQuantity equals quantity, then FULLY_ALLOCATED → COMPLETED.
- Allocation starts ALLOCATED → DELIVERED on NGO confirmation.
- Assignment starts ASSIGNED → ACCEPTED → IN_TRANSIT → AWAITING_CONFIRMATION (assigned volunteer only) → DELIVERED (admin only).

No skipping, reversing or repeating terminal transitions. Reject invalid transitions with 409. Throughout, remainingQuantity + deliveredQuantity cannot exceed quantity.
