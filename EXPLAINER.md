# Playto KYC Pipeline Explainer

### 1. State Machine Location
The KYC state management logic is centralized in the `KYCStateMachine` class within `backend/kyc_app/services.py`. It utilizes a `VALID_TRANSITIONS` map to enforce strict business rules (e.g., preventing a `rejected` application from being moved to `approved`). Transitions are executed via the `transition()` method, which atomically updates the status, saves the model, and generates a `NotificationLog` entry for audit trails.

### 2. Upload Validation Code
Document validation is performed by the `KYCSubmissionSerializer` in `backend/kyc_app/serializers.py`. The `validate()` method enforces a strict 5MB size limit and validates file extensions against a whitelist (PDF, JPG, JPEG, PNG). Complementary client-side validation is implemented in `Dashboard.jsx` using a `handleFileChange` hook to provide immediate feedback and prevent unnecessary large-file uploads to the server.

### 3. Reviewer Queue Query
The reviewer dashboard's queue is managed by `ReviewerQueueView` in `backend/kyc_app/views.py`. The underlying query filters out `draft` submissions and implements a FIFO (First-In-First-Out) priority system by ordering by `updated_at`. The view also calculates real-time metrics, such as "At Risk" submissions (pending > 24 hours) and the rolling 7-day approval rate, using Django ORM aggregations.

### 4. Auth Protection Logic
The system employs a dual-layered authentication and authorization strategy. On the **Backend**, Django REST Framework (DRF) utilizes custom permission classes (`IsMerchant`, `IsReviewer`) to verify the `role` field on the user model. On the **Frontend**, routes are protected by a `ProtectedRoute` component that checks the global `authStore` (Zustand); it not only blocks unauthorized access but also redirects users to their appropriate role-based dashboards.

### 5. One AI-Generated Bug Fixed
**Bug**: Potential circular dependency between `models.py` and `services.py`.
**Details**: In complex Django architectures, importing services inside models (or vice versa) for business logic can trigger `AppRegistryNotReady` errors. This was proactively fixed by moving the state machine logic into a standalone service layer and ensuring it only interacts with models via method arguments, keeping the model layer "thin" and preventing import loops.
