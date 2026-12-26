export const events = [
  {
    type: 'Conference',
    title: 'Digital Matrix Mandala at the 19th World Sanskrit Conference',
    date: '2025-06-26',
    dateLabel: '26–30 June 2025',
    location: 'Kathmandu, Nepal',
    text: 'Our session on structuring classical knowledge for computers, with a demonstration of our Sanskrit tokenizer. Nepal Sanskrit University organized the conference.',
  },
  {
    type: 'Hackathon',
    title: 'SaaS hackathon and model fine-tuning sprint',
    date: '2024-11-12',
    dateLabel: '12 November 2024',
    location: 'A and I Pathshala lab, Dhumbarahi',
    text: 'A 24-hour event where startup teams fine-tuned open language models and connected them to React applications.',
  },
  {
    type: 'Webinar',
    title: 'Zero-knowledge proofs in digital identity',
    date: '2024-09-24',
    dateLabel: '24 September 2024',
    location: 'Online',
    text: 'The mathematics behind zk-SNARKs, and how universities could use them to issue private, checkable records.',
  },
  {
    type: 'Seminar',
    title: 'DevOps for IT managers',
    date: '2024-07-08',
    dateLabel: '8 July 2024',
    location: 'Lalitpur, Nepal',
    text: 'A one-day introduction to branching, containers and automatic failover for people who run IT teams.',
  },
]

export const partnerships = [
  { sector: 'Universities and colleges', text: 'Add machine learning electives, share credits and give students access to computing resources.', how: 'Electives, joint research and internships', to: '/programs/academic-collaborations' },
  { sector: 'NGOs and research institutes', text: 'Work together on open language datasets, digital heritage and translation for local languages.', how: 'Grant-funded research and shared datasets', to: '/research' },
  { sector: 'Companies and startups', text: 'Add developers to your team, search your own documents with AI or test an idea before you invest.', how: 'Dedicated teams, projects and incubation', to: '/programs/industry-collaborations' },
  { sector: 'Government', text: 'Plan secure registries, public portals and translation services, and train the staff who run them.', how: 'Advice, development and training', to: '/services/it-consultancy' },
]

export const jobs = [
  {
    title: 'Junior NLP researcher',
    team: 'Computational Linguistics Lab',
    type: 'Full-time',
    place: 'Remote',
    needs: ['A degree in computer science, linguistics or data science', 'Strong Python, and some PyTorch or Hugging Face', 'Interest in grammar rules and Devanagari text'],
  },
  {
    title: 'React and Next.js developer',
    team: 'Software engineering',
    type: 'Full-time',
    place: 'Hybrid, Kathmandu',
    needs: ['Two or more years of professional React and Next.js', 'Confidence with state management, Tailwind CSS and APIs', 'Understanding of static and server-side rendering'],
  },
  {
    title: 'Infrastructure and system administrator',
    team: 'Future Systems Lab',
    type: 'Full-time',
    place: 'On-site, Kathmandu',
    needs: ['Solid experience with Linux servers, Docker and SSH', 'Experience monitoring GPUs and scheduling model runs', 'Understanding of backups, TLS and Cloudflare'],
  },
  {
    title: 'Education mentor',
    team: 'Education',
    type: 'Part-time or volunteer',
    place: 'Remote',
    needs: ['Enjoyment of teaching code, databases or language', 'Time to review student projects and run a weekly Q&A', 'Patience with beginners'],
  },
]

export const press = [
  {
    date: 'July 2025',
    title: 'Digital Matrix Mandala presented at the World Sanskrit Conference',
    category: 'Research',
    body: [
      'A and I Pathshala Global presented its session “Digital Matrix Mandala” at the 19th World Sanskrit Conference, held in Kathmandu from 26 to 30 June 2025.',
      'The presentation showed how rules from classical Sanskrit grammar can guide a machine learning parser, with the aim of reducing errors when AI translates Devanagari texts.',
    ],
    link: ['/blog/digital-matrix-mandala-wsc-2025', 'Read more about the session'],
  },
  {
    date: 'November 2024',
    title: 'Three startups join the incubation program',
    category: 'Programs',
    body: [
      'Three technology startups have joined our incubation program in Kathmandu after the November hackathon.',
      'They will receive time on our GPU servers to train models, and engineering advice as they prepare their first releases.',
    ],
    link: ['/programs/startup-incubation', 'About the incubation program'],
  },
]
