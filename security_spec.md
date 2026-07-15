# Security Specification (TDD Spec)

## 1. Data Invariants
- **Identity Integrity**: A user can only write or modify their own user profile (document ID matches `request.auth.uid`).
- **Immutable Registration**: Once registered, users cannot modify their `email` or escalation fields like `role` without authorized processes.
- **Report Validation**: Any user submitting a `Report` must have their `citizenId` matching their authenticated `uid`.
- **Report Modifiability**: Citizens can only modify their reports if they are in a `pending` status. Once `diproses`, `selesai`, or `ditolak`, the state is locked against modifications by normal citizens.
- **Admin Privilege Restriction**: General users cannot create, edit, or delete public announcements or gallery items; only admins can perform these operations.
- **Notification Privacy**: Notifications are confidential and can only be read/updated by the user whose `userId` matches the notification's `userId`.

## 2. The "Dirty Dozen" Payloads

### Payload 1: Profile Spoofing
An attacker attempts to write a user profile under another user's UID to assume their identity.
- **Target Path**: `/users/attacker_uid` (where `id` inside matches `victim_uid`)
- **Expected Outcome**: `PERMISSION_DENIED`

### Payload 2: Privilege Escalation
A citizen attempts to self-assign the `admin` role during registration or update.
- **Target Path**: `/users/attacker_uid`
- **Payload**: `{ "role": "admin", "name": "Hacker", ... }`
- **Expected Outcome**: `PERMISSION_DENIED`

### Payload 3: Email Hijacking on Profile Update
A user tries to modify their registered email to spoof credentials.
- **Target Path**: `/users/attacker_uid`
- **Payload**: Changing `email` from `user@domain.com` to `admin@domain.com`
- **Expected Outcome**: `PERMISSION_DENIED` (email is immutable)

### Payload 4: Orphaned Report Submission
A citizen submits a report with a `citizenId` pointing to another user.
- **Target Path**: `/reports/report_123`
- **Payload**: `{ "citizenId": "victim_uid", "title": "Insecure Report", ... }`
- **Expected Outcome**: `PERMISSION_DENIED`

### Payload 5: Altering Closed/Resolved Reports
A citizen attempts to modify description or title on a report whose status has progressed to `selesai`.
- **Target Path**: `/reports/report_123`
- **Payload**: `{ "description": "Malicious edit", "status": "selesai" }`
- **Expected Outcome**: `PERMISSION_DENIED`

### Payload 6: Forging Admin Responses
A general citizen attempts to add `adminNotes` to their own or another report.
- **Target Path**: `/reports/report_123`
- **Payload**: `{ "adminNotes": "Approved by fake admin" }`
- **Expected Outcome**: `PERMISSION_DENIED`

### Payload 7: Public News Forgery
A general citizen attempts to write a public announcement.
- **Target Path**: `/announcements/ann_789`
- **Payload**: `{ "title": "Fake Holiday", "content": "Holiday today!" }`
- **Expected Outcome**: `PERMISSION_DENIED`

### Payload 8: Gallery Item Modification
A citizen attempts to modify or delete a community gallery image.
- **Target Path**: `/gallery_items/gallery_456`
- **Payload**: `{ "title": "Defaced picture" }`
- **Expected Outcome**: `PERMISSION_DENIED`

### Payload 9: Notification Interception
An authenticated user attempts to read another user's private notification.
- **Target Path**: `/notifications/notif_victim`
- **Expected Outcome**: `PERMISSION_DENIED`

### Payload 10: Notification Read-status Spoofing
An attacker tries to mark another citizen's notifications as read.
- **Target Path**: `/notifications/notif_victim`
- **Payload**: `{ "isRead": true }`
- **Expected Outcome**: `PERMISSION_DENIED`

### Payload 11: Id Poisoning on Report Creation
An attacker attempts to create a report with a path variable containing invalid characters or huge bytes to trigger high database compute costs.
- **Target Path**: `/reports/poisoned_id_$$$_###`
- **Expected Outcome**: `PERMISSION_DENIED`

### Payload 12: Timestamp Modification
A citizen attempts to submit a report with a manual falsified `createdAt` string instead of the authoritative server timestamp.
- **Target Path**: `/reports/report_123`
- **Payload**: `{ "createdAt": "2020-01-01" }`
- **Expected Outcome**: `PERMISSION_DENIED`
