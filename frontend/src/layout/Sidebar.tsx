import React from 'react'
import { Icon } from '../components/Icon.tsx'
import { pages, coursePage, type Section } from '../students/navigation.ts'
export function Sidebar({
  page,
  onSelect,
  demo,
}: {
  page: Section
  onSelect: (page: Section) => void
  demo: boolean
}) {
  function item(target: Section) {
    const label = target?.label ?? 'Dashboard'
    return (
      <button
        key={label}
        aria-label={label}
        title={label}
        aria-current={page === target ? 'page' : undefined}
        onClick={() => onSelect(target)}
      >
        <Icon k={target === coursePage ? 'cap' : label} />
        <span>{label}</span>
      </button>
    )
  }
  return (
    <aside id="navigation">
      <strong>
        <i>
          <Icon k="cap" />
        </i>
        <span>Classfolio</span>
      </strong>
      <nav aria-label="Main">
        <small>General</small>
        {item(null)}
        {item(pages[0])}
        {item(pages[1])}
        {item(pages[2])}
        <small>Academics</small>
        {item(coursePage)}
        {item(pages[3])}
        {item(pages[4])}
      </nav>
      <footer className="account">
        <b className="avatar">AD</b>
        <div>
          Administrator
          <small>{demo ? 'Demo · resets on restart' : 'Local workspace'}</small>
        </div>
      </footer>
    </aside>
  )
}
