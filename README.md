# Classfolio

A local student management app for one administrator. The React frontend and Node.js API are independent npm projects. Keep both directories alongside `shared/`, which contains the TypeScript record definition and calculation helpers.

## Project structure

- `frontend/src/main.tsx` mounts React. `app.tsx` composes the workspace.
- `frontend/src/layout/` contains the sidebar and header. Shared UI and formatting helpers live in `components/` and `utils/`.
- `frontend/src/students/` contains the directory, dashboard, forms and receipts. `useStudents.ts` manages state and `api.ts` handles requests.
- `frontend/src/styles/index.css` imports styles in cascade order.
- `backend/src/server.ts` starts the server. `app.ts` connects the HTTP handler in `http/` to the MongoDB or demo store in `storage/`.
- `backend/src/students/change.ts` validates and applies student updates.
- `shared/model.ts` defines the student record and calculations used on both sides.

## Setup

Use Node.js 24.10+ and npm. From the repository root, install dependencies separately.

```sh
npm install --prefix backend
npm install --prefix frontend
npm install
```

The root installation supplies optional formatting and type-checking tools.

## Start both services

With MongoDB running, use one command from the repository root.

```sh
npm run dev
```

The API starts first on port 3000. Once it is listening, the launcher builds and serves the frontend at http://127.0.0.1:5173. Press Ctrl+C to stop both. Use `npm run demo` for the same sequence with temporary sample data and no MongoDB.

## Run the backend separately

With MongoDB running locally, start the API in one terminal.

```sh
npm --prefix backend start
```

The default connection is `mongodb://127.0.0.1:27017/classfolio`. To change it, set the backend environment variable `MONGODB_URI` including a database name. Keep credentials out of source control.

To explore with fictional students without MongoDB, use `npm --prefix backend run demo` instead. Data resets when the API stops. Both modes listen at http://127.0.0.1:3000/api.

## Run the frontend separately

In a second terminal, build and serve the UI.

```sh
npm --prefix frontend run dev
```

Visit http://127.0.0.1:5173. Run `npm run build` after UI changes and refresh. To serve a previously built bundle use `npm --prefix frontend start`.

## Use the app

- Open **Courses** to filter ASK Academy courses by stream or topic. Expand a course for its syllabus, then choose **Enroll** to prefill its total fee. Edit the fee for an individual student or clear it to defer billing.
- The catalogue in `shared/courses.ts` is a snapshot. Updating it changes suggested fees for future enrollments. Existing student fees and receipts are preserved.

- Select **Add student** to enroll someone in one course. Fees and payments are optional at enrollment. Leave the fee blank to set it later under **Payments**, or enter zero for a free course. Enter amounts in whole rupees. Ten-digit numbers use +91. Include the country code for other numbers.
- Select a student’s name to open their dashboard. Record one attendance status per date in India time. Saving again corrects that date.
- At registration, select **Pay in monthly installments** to split the fee after any initial payment. Choose 1–36 monthly payments and a first due date. The suggested date is the joining date, or one month later if a deposit is paid. The first installments absorb any extra rupees. Shorter months use their last day when needed.
- Check each student's schedule in their profile. Payments apply to the oldest unpaid installment first. The payment form suggests the next amount and accepts partial or advance payments. Scheduling does not collect money automatically.
- Record payments in the dashboard. Print or save each receipt as PDF. WhatsApp opens a text receipt for review and manual sending. Demo students open the recipient picker.
- Set progress to 100% to mark completion. Add exam results as marks earned and maximum marks.

Both servers bind to loopback. Anyone with local access can read and change all records. Use sample data until authentication, access controls and backups are in place.

## Checks

Run `npm test` for in-memory API tests in `backend/tests/` and React rendering tests in `frontend/tests/`, `npm run check` for TypeScript checks and `npm run format` for Prettier. To verify persistence, enroll a fictional student in MongoDB mode, restart the API and refresh the directory.

## Versioning

The root `package.json` holds the app version. Each push to `main` triggers GitHub Actions to run `npm run version:patch` once, even when the push contains multiple commits. For example, `1.0.0` becomes `1.0.1`. The workflow commits the change using the built-in GitHub token. Pull the latest `main` before starting new work to include the automated commit.
