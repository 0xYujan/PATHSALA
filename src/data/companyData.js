export const team = [
  { name: 'Shiva Regmi', role: 'Founder and Managing Director', text: 'Leads our language research and international partnerships.' },
  { name: 'Yujan Adhikari', role: 'Lead Software Architect', text: 'Designs the systems behind our web and cloud projects.' },
  { name: 'Biraj Devkota', role: 'DevOps and Infrastructure Lead', text: 'Runs our servers, deployments and computing resources.' },
  { name: 'Lakita Shrestha', role: 'Coordinator and Language Instructor', text: 'Runs the Nepali language classes and looks after clients.' },
]

export const values = [
  ['Students first', 'Every change to a course starts with one question: will people learn more?'],
  ['AI as a tool', 'We use AI where it helps someone learn or work better, and leave it out where it does not.'],
  ['Built for people', 'We design software around how people actually work.'],
  ['Open by default', 'We want our datasets, tools and findings to be useful to other researchers.'],
]

export const timeline = [
  { year: '2022', title: 'Founded in Kathmandu', text: 'A small team of teachers and developers started building digital courses.' },
  { year: '2023', title: 'First learning platform', text: 'We launched web and mobile learning portals for students in Nepal.' },
  { year: '2024', title: 'Services for clients', text: 'We began building web and cloud software and running AI workshops for partners.' },
  { year: '2025', title: 'World Sanskrit Conference', text: 'We presented our work on Sanskrit and digital heritage in Kathmandu.' },
  { year: '2026', title: 'Computing for startups', text: 'We set up GPU servers and opened them to startups in our incubation program.' },
]

export const plans = [
  ['Translation that works offline', 'Smaller Nepali translation models that run on ordinary phones.'],
  ['Checkable certificates', 'Academic records that can be verified without exposing private details.'],
  ['More languages', 'Open tools for more of the languages spoken across Nepal and Asia.'],
]

export const projects = [
  {
    title: 'AI Pathshala app',
    kind: 'Product',
    status: 'In development',
    text: 'A mobile app for students in Nepal who are preparing to study abroad. It teaches languages in short lessons and adjusts the difficulty to each learner.',
    points: ['Lessons that adapt to the learner', 'Daily progress tracking', 'Works offline'],
  },
  {
    title: 'Digital Matrix Mandala',
    kind: 'Research',
    status: 'Presented in June 2025',
    text: 'A study of how classical knowledge systems can be structured for computers, presented at the 19th World Sanskrit Conference in Kathmandu.',
    points: ['Sanskrit word analysis', 'Metadata for old manuscripts', 'Grammar rules combined with AI'],
    to: ['/blog/digital-matrix-mandala-wsc-2025', 'Read about the session'],
  },
  {
    title: 'Nepali language model',
    kind: 'Research',
    status: 'Preparing the dataset',
    text: 'Fine-tuning open language models so that they write better Nepali, using hardware a small lab can afford.',
    points: ['Cleaned Nepali text', 'Low-memory fine-tuning', 'Reviewed by native speakers'],
    to: ['/research/ai-research', 'See our language research'],
  },
  {
    title: 'Student credential registry',
    kind: 'Research',
    status: 'Prototype',
    text: 'A way for graduates to prove a qualification is genuine without sharing their transcript.',
    points: ['Zero-knowledge proofs', 'No call to the university needed', 'Private by design'],
    to: ['/research/blockchain-research', 'See our identity research'],
  },
]
