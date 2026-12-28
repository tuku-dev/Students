import React, { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { today, due, rate, type Student } from '../../shared/model.ts'
import app from '../../package.json' with { type: 'json' }
import './style.css'
const api = 'http://127.0.0.1:3000/api'
const paths = {
  Students:
    'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2 M12.5 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M16 3.5a4 4 0 0 1 0 7.5 M17 14q5 1 5 7',
  Attendance:
    'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2 M7 3v4m10-4v4M3 10h18M8 15l3 3 5-5',
  Payments: 'M5 2l3 2 4-2 4 2 3-2v20l-3-2-4 2-4-2-3 2z M9 8h6m-6 4h6m-6 4h3',
  Progress: 'M3 3v18h18M7 15l4-5 4 2 6-8m-5 0h5v5',
  'Exam results': 'M9 4H5v18h14V4h-4M9 2h6v5H9zM9 14l2 2 4-5',
  cap: 'M1 9l11-6 11 6-11 6z M5 12v5q7 6 14 0v-5M22 10v7',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',
  plus: 'M12 5v14M5 12h14',
  arrow: 'M9 6l6 6-6 6',
  close: 'M6 6l12 12M18 6L6 18',
  coin: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M9 7h6m-6 3h6M9 7q8 3 0 6l5 5',
}
function Icon({ k }: { k: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={paths[k as keyof typeof paths]} />
    </svg>
  )
}
const money = (n: number) => '₹' + n.toLocaleString('en-IN')
const date = (d: string) =>
  new Date(d + 'T12:00').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
const pages = ['Students', 'Attendance', 'Payments', 'Progress', 'Exam results']
const actions = ['Profile', 'Attendance', 'Payment', 'Progress', 'Result']
export function App() {
  const [students, set] = useState<Student[]>([]),
    [demo, preview] = useState(false),
    [page, go] = useState(0),
    [q, search] = useState(''),
    [course, filter] = useState(''),
    [panel, show] = useState(''),
    [id, select] = useState(''),
    [error, warn] = useState(''),
    [busy, wait] = useState(false),
    [receipt, choose] = useState(0),
    [day, pick] = useState(today()),
    [offset, skip] = useState(0)
  useEffect(() => {
    fetch(api)
      .then((r) => r.json())
      .then((d) => {
        if (!d.students) throw Error()
        set(d.students)
        preview(d.demo)
      })
      .catch(() =>
        warn('Unable to load students. Check the server and reload.'),
      )
  }, [])
  const s = students.find((x) => x._id === id)
  const p = s?.payments[receipt]
  const list = students.filter(
    (x) =>
      (!course || x.course === course) &&
      [x.name, x.phone, x._id, x.course]
        .join(' ')
        .toLowerCase()
        .includes(q.toLowerCase().trim()),
  )
  function open(name: string, x = s) {
    select(x?._id || '')
    warn('')
    show(name)
    pick(today())
  }
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget))
    wait(true)
    try {
      const r = await fetch(api, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          id: s?._id,
          version: s?.version,
          action: panel,
        }),
      })
      const value = await r.json()
      if (!r.ok) return warn(value)
      set(s ? students.map((x) => (x === s ? value : x)) : [value, ...students])
      if (!s) {
        search('')
        filter('')
        skip(0)
      }
      choose(0)
      open(panel === 'Payment' ? 'Receipt' : 'Profile', value)
    } catch {
      warn('Connection lost. Reload before retrying.')
    } finally {
      wait(false)
    }
  }
  const metrics = [
    ['Students', 'Total students', students.length],
    [
      'Attendance',
      'Present today',
      students.filter((x) => x.attendance[today()] === 'Present').length,
    ],
    [
      'coin',
      'Fees outstanding',
      money(students.reduce((a, x) => a + due(x), 0)),
    ],
    ['cap', 'Completed', students.filter((x) => x.progress === 100).length],
  ]
  const message =
    s && p
      ? [
          'Classfolio • Payment receipt',
          p.id,
          date(p.date),
          s.name,
          s.course,
          'Received ' + money(p.amount) + ' via ' + p.method,
          'Balance after payment ' + money(p.balance),
        ].join('\n')
      : ''
  return (
    <>
      <aside>
        <strong>
          <i>
            <Icon k="cap" />
          </i>
          Classfolio
        </strong>
        <small>MANAGEMENT</small>
        <nav>
          {pages.map((label, i) => (
            <button
              key={label}
              className={page === i ? 'active' : ''}
              onClick={() => {
                go(i)
                search('')
                filter('')
                skip(0)
              }}
            >
              <Icon k={label} />
              {label}
            </button>
          ))}
        </nav>
        <footer>
          <b className="avatar">AD</b>
          <div>
            Administrator
            <small>
              {demo ? 'Demo · resets on restart' : 'Local workspace'}
            </small>
          </div>
        </footer>
      </aside>
      <main>
        <header>
          <span>Workspace</span>
          <Icon k="arrow" />
          <b>{pages[page]}</b>
          <span className="right">
            <Icon k="Attendance" />
            {date(today())}
            <span className="version">v{app.version}</span>
          </span>
        </header>
        <article>
          <section>
            <div>
              <h1>{page ? pages[page] : 'Student overview'}</h1>
              <span>
                {
                  [
                    'Manage enrollment, fees and academic progress.',
                    'Select a student to mark or correct daily attendance.',
                    'Record payments and share receipts from student profiles.',
                    'Update progress to 100% to complete a course.',
                    'Select a student to add an exam score.',
                  ][page]
                }
              </span>
            </div>
            <button
              className="primary"
              onClick={() => {
                open('Enroll')
                select('')
              }}
            >
              <Icon k="plus" />
              Add student
            </button>
          </section>
          <div className="cards">
            {metrics.map(([k, label, v], i) => (
              <div key={label}>
                <i className={'c' + i}>
                  <Icon k={String(k)} />
                </i>
                <div>
                  <span>{label}</span>
                  <h2>{v}</h2>
                </div>
              </div>
            ))}
          </div>
          {!panel && error && <p>{error}</p>}
          <div className="box">
            <section>
              <h3>{page ? pages[page] + ' records' : 'Student directory'}</h3>
              <label className="search">
                <Icon k="search" />
                <input
                  placeholder="Search students..."
                  aria-label="Search students"
                  value={q}
                  onChange={(e) => {
                    search(e.target.value)
                    skip(0)
                  }}
                />
              </label>
              <select
                aria-label="Course filter"
                value={course}
                onChange={(e) => {
                  filter(e.target.value)
                  skip(0)
                }}
              >
                <option value="">All courses</option>
                {Array.from(new Set(students.map((x) => x.course))).map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </section>
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    {[
                      'Student',
                      'Course',
                      page === 1 ? 'Today' : 'Attendance',
                      'Progress',
                      page === 4 ? 'Last result' : 'Fee status',
                      '',
                    ].map((t) => (
                      <th key={t}>{t}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {list.slice(offset, offset + 8).map((x, i) => (
                    <tr key={x._id} onClick={() => open(actions[page], x)}>
                      <td>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            open('Profile', x)
                          }}
                        >
                          <b className={'avatar c' + (i % 5)}>
                            {x.name
                              .split(/\s+/)
                              .slice(0, 2)
                              .map((n) => n[0])
                              .join('')
                              .toUpperCase()}
                          </b>
                          <div>
                            {x.name}
                            <small>ST-{x._id.slice(-6).toUpperCase()}</small>
                          </div>
                        </button>
                      </td>
                      <td>{x.course}</td>
                      <td>
                        {page === 1
                          ? x.attendance[today()] || 'Unmarked'
                          : rate(x)}
                      </td>
                      <td>
                        <div className="bar">
                          <div>
                            <i
                              style={{
                                width: x.progress + '%',
                                background: x.progress === 100 ? '#11ab85' : '',
                              }}
                            />
                          </div>
                          {x.progress}%
                        </div>
                      </td>
                      <td>
                        {page === 4 ? (
                          x.results.length ? (
                            x.results[0].score + '/' + x.results[0].total
                          ) : (
                            '—'
                          )
                        ) : (
                          <em className={due(x) ? 'pending' : ''}>
                            {due(x) ? 'Pending' : 'Paid'}
                          </em>
                        )}
                      </td>
                      <td>
                        <button aria-label={actions[page] + ' for ' + x.name}>
                          <Icon k="arrow" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!list.length && (
              <center>
                {students.length
                  ? 'No matching students'
                  : 'Add your first student to get started.'}
              </center>
            )}
            <section className="pager">
              <span>
                Showing {list.length ? offset + 1 : 0}–
                {Math.min(offset + 8, list.length)} of {list.length} students
              </span>
              <button disabled={!offset} onClick={() => skip(offset - 8)}>
                Previous
              </button>
              <button
                disabled={offset + 8 >= list.length}
                onClick={() => skip(offset + 8)}
              >
                Next
              </button>
            </section>
          </div>
        </article>
      </main>
      {panel && (
        <dialog
          ref={(el) => {
            if (el && !el.open) el.showModal()
          }}
          onCancel={(e) => {
            e.preventDefault()
            if (!busy) open('')
          }}
        >
          <section>
            <h2>
              {panel === 'Enroll'
                ? 'Add student'
                : panel === 'Receipt'
                  ? 'Payment receipt'
                  : panel === 'Profile'
                    ? 'Student dashboard'
                    : panel}
            </h2>
            <button disabled={busy} aria-label="Close" onClick={() => open('')}>
              <Icon k="close" />
            </button>
          </section>
          {panel === 'Receipt' && p && s ? (
            <>
              <pre>{message}</pre>
              <section>
                <button onClick={() => open('Profile')}>Back</button>
                <button onClick={() => window.print()}>Print / PDF</button>
                <a
                  className="primary"
                  target="_blank"
                  rel="noreferrer"
                  href={
                    'https://wa.me/' +
                    (s._id.startsWith('demo') ? '' : s.phone) +
                    '?text=' +
                    encodeURIComponent(message)
                  }
                >
                  Share on WhatsApp
                </a>
              </section>
            </>
          ) : (
            <>
              {s && (
                <>
                  <h3>
                    {s.name} · {s.course}
                  </h3>
                  <span>
                    +{s.phone} · Joined {date(s.joined)}
                  </span>
                </>
              )}
              {panel === 'Profile' && s ? (
                <>
                  <div className="summary">
                    Attendance {rate(s)} ·{' '}
                    {s.progress === 100
                      ? 'Completed'
                      : s.progress + '% complete'}
                    <br />
                    Due {money(due(s))} of {money(s.fee)}
                  </div>
                  <section>
                    {actions.slice(1).map((a) => (
                      <button
                        className="active"
                        key={a}
                        disabled={a === 'Payment' && !due(s)}
                        onClick={() => open(a)}
                      >
                        {a}
                      </button>
                    ))}
                  </section>
                  <h4>Payment receipts</h4>
                  {!s.payments.length
                    ? 'No payments yet'
                    : s.payments.map((r, i) => (
                        <button
                          className="row"
                          key={r.id}
                          onClick={() => {
                            choose(i)
                            open('Receipt')
                          }}
                        >
                          {date(r.date)} · {r.method} · {money(r.amount)}{' '}
                          <Icon k="arrow" />
                        </button>
                      ))}
                  <h4>Exam results</h4>
                  {!s.results.length
                    ? 'No results yet'
                    : s.results.map((r, i) => (
                        <div key={i}>
                          {date(r.date)} · {r.title} · {r.score}/{r.total}
                        </div>
                      ))}
                  <h4>Attendance history</h4>
                  {!Object.keys(s.attendance).length
                    ? 'No attendance yet'
                    : Object.entries(s.attendance)
                        .sort()
                        .reverse()
                        .map(([d, v]) => (
                          <div key={d}>
                            {date(d)} · {v}
                          </div>
                        ))}
                </>
              ) : (
                <form key={panel} onSubmit={save}>
                  {!s && (
                    <>
                      <label>
                        Full name
                        <input name="name" required maxLength={80} />
                      </label>
                      <label>
                        WhatsApp number (India +91 by default)
                        <input name="phone" type="tel" required />
                      </label>
                      <label>
                        Course
                        <input name="course" required maxLength={80} />
                      </label>
                      <label>
                        Total fee (₹)
                        <input name="fee" type="number" min="0" required />
                      </label>
                    </>
                  )}
                  {panel !== 'Progress' && (
                    <label>
                      {s ? 'Date' : 'Joining date'}
                      <input
                        type="date"
                        name="date"
                        required
                        value={day}
                        onChange={(e) => pick(e.target.value)}
                        min={s?.joined}
                        max={today()}
                      />
                    </label>
                  )}
                  {panel === 'Attendance' && (
                    <label>
                      Status
                      <select
                        key={day}
                        name="status"
                        defaultValue={s?.attendance[day]}
                      >
                        <option>Present</option>
                        <option>Absent</option>
                      </select>
                    </label>
                  )}
                  {panel === 'Progress' && (
                    <label>
                      Progress (100% completes the course)
                      <input
                        type="number"
                        name="progress"
                        min="0"
                        max="100"
                        defaultValue={s?.progress}
                        required
                      />
                    </label>
                  )}
                  {panel === 'Payment' && s && (
                    <>
                      <label>
                        Amount (balance {money(due(s))})
                        <input
                          type="number"
                          name="amount"
                          min="1"
                          max={due(s)}
                          required
                        />
                      </label>
                      <label>
                        Method
                        <select name="method">
                          <option>UPI</option>
                          <option>Cash</option>
                          <option>Card</option>
                          <option>Bank transfer</option>
                        </select>
                      </label>
                    </>
                  )}
                  {panel === 'Result' && (
                    <>
                      <label>
                        Exam name
                        <input name="title" required />
                      </label>
                      <label>
                        Marks obtained
                        <input type="number" min="0" name="score" required />
                      </label>
                      <label>
                        Maximum marks
                        <input
                          type="number"
                          min="1"
                          name="total"
                          required
                          defaultValue="100"
                        />
                      </label>
                    </>
                  )}
                  {error && <p role="alert">{error}</p>}
                  <section>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => open(s ? 'Profile' : '')}
                    >
                      Cancel
                    </button>
                    <button className="primary" disabled={busy}>
                      {panel === 'Payment'
                        ? 'Save & generate receipt'
                        : s
                          ? 'Save changes'
                          : 'Enroll student'}
                    </button>
                  </section>
                </form>
              )}
            </>
          )}
        </dialog>
      )}
    </>
  )
}
if (typeof document !== 'undefined')
  createRoot(document.getElementById('root')!).render(<App />)
