# Changelog

## 1.0.5

- Added optional monthly installment plans at enrollment with a deposit, first due date and schedule preview.
- Track overdue installments and apply partial or advance payments to the oldest outstanding amount first. Receipts include the next installment amount and due date.

## 1.0.4

- Added a searchable catalogue of 12 ASK Academy courses with course details, tuition and enrollment counts.
- Prefill the total course fee when enrolling from the catalogue. Administrators can override the amount or defer setting it.
- Allow enrollment without payment. Generate a receipt only when a positive payment is recorded and distinguish unset fees from paid balances.

## 1.0.3

### Admin dashboard

- Added clickable totals for enrollment, attendance, outstanding fees and course completion.
- Added attendance charts for the last 7, 14 or 30 days and a course enrollment chart. Unmarked attendance stays separate from absences.
- Updated the sidebar, typography, tables and forms with a Gentelella-inspired theme. The sidebar collapses on desktop and opens as a drawer on mobile.
- Moved the administrator profile and workspace status to the sidebar footer. Fixed the selected menu item's hover color.

### Project structure and tests

- Split React views, form handling, API calls and styles into separate modules.
- Separated HTTP handling, student validation, MongoDB storage and demo data. Added attendance history to demo records only.
- Added six React rendering tests and included them in the root test command alongside the four API tests.
