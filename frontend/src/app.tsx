import { Catalogue } from './courses/Catalogue.tsx'
import React from 'react'
import { Sidebar } from './layout/Sidebar.tsx'
import { Header } from './layout/Header.tsx'
import { Icon } from './components/Icon.tsx'
import { pages, type Section } from './students/navigation.ts'
import { Metrics } from './dashboard/Metrics.tsx'
import { AttendanceChart } from './dashboard/AttendanceChart.tsx'
import { CourseChart } from './dashboard/CourseChart.tsx'
import { Directory } from './students/Directory.tsx'
import { StudentDialog } from './students/StudentDialog.tsx'
import { useStudents } from './students/useStudents.ts'

export function App() {
  const [page, setPage] = React.useState<Section>(null)
  const [initialCourse, setInitialCourse] = React.useState('')
  function enroll(name = '') {
    setInitialCourse(name)
    dialog.open('Enroll')
  }
  const [mobile, setMobile] = React.useState(false)
  const [collapsed, setCollapsed] = React.useState(false)
  const [drawer, setDrawer] = React.useState(false)
  const { students, demo, dialog } = useStudents()
  React.useEffect(() => {
    const media = window.matchMedia('(max-width: 950px)')
    function update() {
      setMobile(media.matches)
      setDrawer(false)
    }
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  function select(next: Section) {
    setPage(next)
    setDrawer(false)
    window.scrollTo(0, 0)
  }
  return (
    <div
      className={
        mobile
          ? drawer
            ? 'drawer-open'
            : 'mobile'
          : collapsed
            ? 'compact'
            : ''
      }
      onKeyDown={(e) => {
        if (e.key === 'Escape') setDrawer(false)
      }}
    >
      {(!mobile || drawer) && (
        <Sidebar page={page} onSelect={select} demo={demo} />
      )}
      {drawer && (
        <button
          className="shade"
          aria-label="Close navigation"
          onClick={() => setDrawer(false)}
        />
      )}
      <main>
        <Header
          title={page?.label ?? 'Dashboard'}
          expanded={mobile ? drawer : !collapsed}
          toggle={() =>
            mobile ? setDrawer(!drawer) : setCollapsed(!collapsed)
          }
        />
        <article>
          <section className="heading">
            <div>
              <h1>{page?.label ?? 'Student overview'}</h1>
              {page && <span>{page.description}</span>}
            </div>
            <button className="primary" onClick={() => enroll()}>
              <Icon k="plus" />
              Add student
            </button>
          </section>
          {!page && (
            <>
              <Metrics students={students} select={select} />
              <div className="charts">
                <AttendanceChart students={students} />
                <CourseChart students={students} />
              </div>
            </>
          )}
          {!dialog.panel && dialog.error && <p>{dialog.error}</p>}
          {page?.action === 'Courses' ? (
            <Catalogue students={students} enroll={enroll} />
          ) : (
            <Directory
              key={(page?.label ?? 'dashboard') + students.length}
              page={page ?? pages[0]}
              students={students}
              open={dialog.open}
            />
          )}
        </article>
      </main>
      {dialog.panel && (
        <StudentDialog {...dialog} initialCourse={initialCourse} />
      )}
    </div>
  )
}
