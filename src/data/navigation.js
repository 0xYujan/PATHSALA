import { servicesData, serviceGroups } from './servicesData'
import { educationData } from './educationData'
import { researchData } from './researchData'

const toLink = (base) => (item) => ({ to: `${base}/${item.slug}`, label: item.title })

export const menus = [
  {
    label: 'Services',
    to: '/services',
    all: 'All services',
    columns: serviceGroups.map((group) => ({
      title: group.title,
      links: servicesData.filter((s) => s.group === group.id).map(toLink('/services')),
    })),
  },
  {
    label: 'Education',
    to: '/education',
    all: 'All education programs',
    columns: [
      { title: 'Programs', links: educationData.map(toLink('/education')) },
      { title: 'Free resources', links: [{ to: '/knowledge-hub', label: 'Knowledge hub' }, { to: '/blog', label: 'Articles' }] },
    ],
  },
  {
    label: 'Research',
    to: '/research',
    all: 'Research overview',
    columns: [
      { title: 'Areas', links: researchData.map(toLink('/research')) },
      { title: 'Findings', links: [{ to: '/research-library', label: 'Research library' }, { to: '/future-vision', label: 'Future vision' }] },
    ],
  },
  {
    label: 'Programs',
    to: '/programs',
    all: 'All programs',
    columns: [
      { title: 'Join us', links: [
        { to: '/programs/startup-incubation', label: 'Startup incubation' },
        { to: '/programs/internship-programs', label: 'Internships' },
        { to: '/programs/innovation-hub', label: 'Innovation hub' },
        { to: '/programs/community-programs', label: 'Community programs' },
      ] },
      { title: 'Work with us', links: [{ to: '/partnerships', label: 'Partnerships' }, { to: '/events', label: 'Events' }] },
    ],
  },
  {
    label: 'Company',
    to: '/about',
    all: 'About us',
    columns: [
      { title: 'Who we are', links: [{ to: '/about#team', label: 'Team' }, { to: '/projects', label: 'Projects' }, { to: '/newsroom', label: 'News' }] },
      { title: 'Get involved', links: [{ to: '/careers', label: 'Careers' }, { to: '/contact', label: 'Contact' }] },
    ],
  },
]
