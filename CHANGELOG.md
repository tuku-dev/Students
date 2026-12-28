# Changelog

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
