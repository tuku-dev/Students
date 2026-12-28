import React from 'react'
const paths = {
  menu: 'M3 5h18M3 12h18M3 19h18',
  Dashboard: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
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
export function Icon({ k }: { k: string }) {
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
