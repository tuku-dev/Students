// ASK Academy revised catalogue and Spoken English course outline.
// A null monthly rate means only a total was published.
export type Course = {
  name: string
  stream: string
  level: string
  months: number
  topics: string
  outcome: string
  monthly: number | null
  total: number
  prerequisite: string
  provisional: boolean
}
export const courses: Course[] = [
  {
    stream: 'Computer applications',
    name: 'Basic Computer Course (BCC)',
    level: 'Beginner',
    months: 4,
    topics:
      'Computer fundamentals (including computer components and their functions), Windows, files and folders, typing, Word, Excel, PowerPoint, internet, email, online services, cyber safety',
    outcome: 'Documents, spreadsheets, presentations and online tasks',
    monthly: 600,
    total: 2400,
    prerequisite: 'None',
    provisional: false,
  },
  {
    stream: 'Computer applications',
    name: 'Diploma in Computer Applications (DCA)',
    level: 'Intermediate',
    months: 6,
    topics:
      'Basic computer course topics, advanced Word, Excel and PowerPoint, programming logic, introductory C and C++',
    outcome: 'Office portfolio and simple programs',
    monthly: 750,
    total: 4500,
    prerequisite: 'None; includes basic course content',
    provisional: false,
  },
  {
    stream: 'Computer applications',
    name: 'Advanced Computer Applications (PGDCA Pathway)',
    level: 'Advanced',
    months: 12,
    topics:
      'DCA topics, HTML, CSS, JavaScript, database concepts, MySQL, PHP, integrated project',
    outcome: 'Office automation and database-backed website',
    monthly: 1000,
    total: 12000,
    prerequisite: 'Basic literacy; includes DCA content',
    provisional: false,
  },
  {
    stream: 'Web development',
    name: 'Website Designing',
    level: 'Beginner',
    months: 6,
    topics:
      'Code editor, HTML, CSS, responsive design, CSS Frameworks, JavaScript, Photoshop for web assets, Git/GitHub, hosting',
    outcome: 'Responsive published website',
    monthly: 1300,
    total: 7800,
    prerequisite: 'Basic computer skills',
    provisional: false,
  },
  {
    stream: 'Web development',
    name: 'Full Stack Web Development',
    level: 'Advanced',
    months: 12,
    topics:
      'HTML, CSS, JavaScript, Git/GitHub, frontend framework, JSON, Node.js, Express, REST APIs, database concepts, MySQL, MongoDB introduction, authentication, deployment, Photoshop/Illustrator basics',
    outcome: 'Deployed full-stack application',
    monthly: 2000,
    total: 24000,
    prerequisite: 'Basic computer skills; includes web design foundations',
    provisional: false,
  },
  {
    stream: 'Creative technology',
    name: 'Graphic Design',
    level: 'Beginner–intermediate',
    months: 6,
    topics:
      'Design principles, colour, typography, Photoshop, Illustrator, print and digital design',
    outcome: 'Branding and design portfolio',
    monthly: 1400,
    total: 8400,
    prerequisite: 'Basic computer skills',
    provisional: false,
  },
  {
    stream: 'Creative technology',
    name: 'Video Editing',
    level: 'Beginner–intermediate',
    months: 3,
    topics:
      'Storyboarding, Adobe Premiere Pro, editing, audio, colour correction, titles, export',
    outcome: 'Edited short video',
    monthly: 1200,
    total: 3600,
    prerequisite: 'Basic computer skills',
    provisional: false,
  },
  {
    stream: 'Creative technology',
    name: '3D Modelling and Animation',
    level: 'Intermediate',
    months: 12,
    topics:
      '3D fundamentals, modelling, materials, lighting, rendering, animation, 3ds Max as primary tool, Maya introduction',
    outcome: '3D scene and short animation',
    monthly: 2200,
    total: 26400,
    prerequisite: 'Basic computer skills',
    provisional: false,
  },
  {
    stream: 'Art',
    name: 'Drawing and Visual Art',
    level: 'Beginner',
    months: 6,
    topics:
      'Pencil/pen art, observation, sketching, perspective, shading, colouring, composition, storyboarding',
    outcome: 'Traditional art portfolio',
    monthly: 700,
    total: 4200,
    prerequisite: 'None',
    provisional: true,
  },
  {
    stream: 'Art',
    name: 'Advanced Drawing and Digital Art',
    level: 'Advanced',
    months: 12,
    topics:
      'Pencil/pen art, sketching, colouring, storyboarding, Photoshop, Illustrator, digital art, digital painting',
    outcome: 'Digital and traditional art portfolio',
    monthly: 1200,
    total: 14400,
    prerequisite: 'Drawing fundamentals; includes foundation review',
    provisional: true,
  },
  {
    stream: 'Spoken English',
    name: 'Spoken English + Personality Development (Level 1)',
    level: 'Beginner',
    months: 4,
    topics:
      'Introductions, grammar, daily routines, questions and everyday conversations',
    outcome: 'Speak confidently in everyday situations',
    monthly: null,
    total: 4000,
    prerequisite: 'Not specified',
    provisional: false,
  },
  {
    stream: 'Spoken English',
    name: 'Spoken English + Personality Development (Level 2)',
    level: 'Conversation & Presentation',
    months: 6,
    topics:
      'Conversation practice, presentations, mock interviews and feedback',
    outcome: 'Give presentations and take part in interviews',
    monthly: null,
    total: 5800,
    prerequisite: 'Not specified',
    provisional: false,
  },
]
export function findCourse(name: string) {
  const normalized = name.trim().toLowerCase()
  return courses.find(
    (c) =>
      c.name.toLowerCase() === normalized ||
      c.name.match(/\(([A-Z]{3,5})(?: Pathway)?\)$/)?.[1].toLowerCase() ===
        normalized ||
      c.name.replace(/ \((BCC|DCA)\)$/, '').toLowerCase() === normalized,
  )
}
