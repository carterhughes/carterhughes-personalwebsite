const goodreadsUserId = '196791379';
const goodreadsProfileUrl = `https://www.goodreads.com/user/show/${goodreadsUserId}-carter-hughes`;

export const site = {
  name: 'Carter Hughes',
  title: 'Carter Hughes | Data Engineer & Spatial Data Architect',
  description:
    'Carter Hughes is a principal data engineer and spatial data architect working at the intersection of public lands, lakehouse platforms, GIS, and community stewardship.',
  url: 'https://carterhughes.dev',
  location: 'Harpers Ferry, West Virginia',
  email: 'hello@carterhughes.dev',
  goodreads: {
    userId: goodreadsUserId,
    profileUrl: goodreadsProfileUrl,
  },
  social: {
    linkedin: 'https://www.linkedin.com/in/carterhughes',
    github: 'https://github.com/carterhughes',
    facebook: 'https://www.facebook.com/profile.php?id=61585005205350',
    instagram: 'https://www.instagram.com/cart3rhugh3s',
    youtube: 'https://www.youtube.com/@carter.hughes',
    alltrails: 'https://www.alltrails.com/members/carter-hughes-1',
    inaturalist: 'https://www.inaturalist.org/people/carterhughes286',
    goodreads: goodreadsProfileUrl,
  },
} as const;

export const sitePages = {
  home: {
    href: '/',
    label: 'Home',
    title: 'Carter Hughes | Data Engineer & Spatial Data Architect',
    description:
      'Carter Hughes is a principal data engineer and spatial data architect working at the intersection of public lands, lakehouse platforms, GIS, and community stewardship.',
    searchCategory: 'Page',
  },
  search: {
    href: '/search/',
    label: 'Search',
    title: 'Search | Carter Hughes',
    description:
      'Search writing, projects, presentations, resume content, and pages across carterhughes.dev.',
    searchCategory: 'Page',
  },
  connect: {
    href: '/connect/',
    label: 'Connect',
    title: 'Connect | Carter Hughes',
    description:
      'Contact Carter Hughes about data and spatial engineering, speaking opportunities, trail stewardship, and civic technology.',
    searchCategory: 'Page',
    navigation: 'primary',
  },
  privacy: {
    href: '/privacy/',
    label: 'Privacy',
    title: 'Privacy | Carter Hughes',
    description:
      'How carterhughes.dev handles newsletter subscriptions, browser preferences, third-party services, and request data.',
    searchCategory: 'Page',
  },
  licenses: {
    href: '/licenses/',
    label: 'Licensing',
    title: 'Licensing | Carter Hughes',
    description:
      'Licensing and attribution terms for source code, authored content, photographs, and third-party materials.',
    searchCategory: 'Page',
  },
  terms: {
    href: '/terms/',
    label: 'Terms',
    title: 'Terms of Use | Carter Hughes',
    description:
      'Terms for using the writing, code, photographs, links, and technical material on carterhughes.dev.',
    searchCategory: 'Page',
  },
  accessibility: {
    href: '/accessibility/',
    label: 'Accessibility',
    title: 'Accessibility | Carter Hughes',
    description:
      'Accessibility commitment, known limitations, and a direct way to report issues on carterhughes.dev.',
    searchCategory: 'Page',
  },
  presentations: {
    href: '/presentations/',
    label: 'Presentations',
    title: 'Presentations | Carter Hughes',
    description:
      'Conference presentations and workshops on GIS, data engineering, and public-sector technology.',
    searchCategory: 'Page',
    navigation: 'work',
  },
  projects: {
    href: '/projects/',
    label: 'Projects',
    title: 'Projects | Carter Hughes',
    description:
      'Data engineering and geospatial projects for public-sector systems, trails, and community work.',
    searchCategory: 'Page',
    navigation: 'work',
  },
  resume: {
    href: '/resume/',
    label: 'Resume',
    title: 'Resume | Carter Hughes',
    description:
      'Resume for Carter Hughes, Principal Data Engineer and Spatial Data Architect.',
    searchCategory: 'Page',
    navigation: 'work',
  },
  listens: {
    href: '/listens/',
    label: 'Listens',
    title: 'Podcast Listens | Carter Hughes',
    description:
      'Podcast episodes and shows Carter Hughes has been listening to, powered by Spotify.',
    searchCategory: 'Personal',
    navigation: 'personal',
  },
  writing: {
    href: '/blog/',
    label: 'Writing',
    title: 'Writing | Carter Hughes',
    description:
      'Technical notes and case studies on data engineering, GIS, lakehouse architecture, and public-sector systems.',
    searchCategory: 'Page',
    navigation: 'work',
  },
  reads: {
    href: '/reads/',
    label: 'Reads',
    title: 'Reads | Carter Hughes',
    description:
      'Books Carter Hughes is currently reading and highlighting on Goodreads.',
    searchCategory: 'Personal',
    navigation: 'personal',
  },
  pets: {
    href: '/pets/',
    label: 'Pets',
    title: 'Pets | Carter Hughes',
    description:
      'Meet Atlas, Esri, and Lily, remember Ozark, and browse the latest photos from our shared family pets Google Photos album.',
    searchCategory: 'Personal',
    navigation: 'personal',
  },
} as const;

export type SitePage = (typeof sitePages)[keyof typeof sitePages];

export const connectProfiles = [
  {
    name: 'LinkedIn',
    icon: 'linkedin',
    href: '/go/linkedin/',
    description:
      'Professional updates, presentations, and notes on data engineering, GIS, and public-sector systems.',
  },
  {
    name: 'GitHub',
    icon: 'github',
    handle: '@carterhughes',
    href: '/go/github/',
    description:
      'Web development, spatial data experiments, automation tools, and the code behind this site.',
  },
  {
    name: 'Facebook',
    icon: 'facebook',
    href: '/go/facebook/',
    description:
      'Mostly my dogs, Trail & Town Alliance news, and personal updates.',
  },
  {
    name: 'Instagram',
    icon: 'instagram',
    handle: '@cart3rhugh3s',
    href: '/go/instagram/',
    description:
      'Mostly my dogs, Trail & Town Alliance news, and personal updates.',
  },
  {
    name: 'YouTube',
    icon: 'youtube',
    handle: '@carter.hughes',
    href: '/go/youtube/',
    description:
      'Conference talks, technical presentations, and occasional outdoor videos.',
  },
  {
    name: 'AllTrails',
    icon: 'alltrails',
    href: '/go/alltrails/',
    description:
      'Recorded hikes and saved routes around Harpers Ferry, Bolivar, and nearby parks.',
  },
  {
    name: 'iNaturalist',
    icon: 'inaturalist',
    handle: '@carterhughes286',
    href: '/go/inaturalist/',
    description: 'Plant and wildlife observations recorded in the field.',
  },
  {
    name: 'Goodreads',
    icon: 'goodreads',
    href: '/go/goodreads/',
    description:
      'Books currently on my nightstand, recent finishes, ratings, and reading notes.',
  },
  {
    name: 'Website writing',
    icon: 'rss',
    handle: '/rss.xml',
    href: '/rss.xml',
    description:
      'New writing from carterhughes.dev, delivered through your RSS reader.',
  },
] as const;

export const connectPageCopy = {
  heading: 'Get in touch',
  contact: 'Contact me',
  follow: 'Follow me',
  resume: 'View my resume',
  socialsHeading: 'Find me online',
  socialsIntroduction:
    'LinkedIn is the best place for regular professional updates. The other channels cover code, community work, trails, and my dogs.',
  visitProfile: 'Visit profile',
  subscribe: 'Subscribe',
} as const;

export const resumePageCopy = {
  backHome: 'Back home',
  print: 'Download / Print PDF',
  showEarlier: 'Show 3 earlier positions',
  showResponsibilities: 'Show responsibilities',
  linkedin: 'LinkedIn',
  github: 'GitHub',
} as const;

export const homePageCopy = {
  heroHeading: ['Data and mapping', 'for parks and trails'],
  heroLede:
    'I’m Carter Hughes. I build data and mapping tools for Montgomery Parks and the Trail & Town Alliance of Harpers Ferry & Bolivar.',
  exploreWork: 'Explore my work',
  connect: 'Connect',
  viewResume: 'View resume',
  location: 'Harpers Ferry, WV',
  coordinates: '38.91° N · 77.73° W',
  portraitAlt: 'Professional headshot of Carter Hughes',
  recentWork: 'Recent work',
  communityHeading: 'Life in Harpers Ferry',
  personalHeading: 'Life outside work',
  personalParagraphs: [
    'I live in Harpers Ferry with my wife and our two dogs and cat. Every day includes a walk with Atlas and Esri on the local trails or through one of the town’s historic neighborhoods.',
    'I also like to bake and test new variations of familiar recipes. A weekend trip to a bakery, brewery, cafe, restaurant, or winery is usually even better.',
    'Books and podcasts about politics, history, and technology keep me company through everyday projects. You can see what I’m listening to now or reading now.',
  ],
  volunteerHeading: 'Trail and community volunteering',
  volunteerIntroduction:
    'As Chair of the Trail & Town Alliance of Harpers Ferry & Bolivar, I connect residents, volunteers, visitors, and partner organizations working on trails, access, recreation, and community life.',
  volunteerItems: [
    'Adopt-a-Trail: Coordinating maintenance crews, welcoming new volunteers, and addressing larger trail problems such as downed trees.',
    'Communications: I lead monthly meetings, write the alliance newsletter, and manage its social media channels.',
    'Data services: Mapping applications through HF Trails support trail inventory, ecology, stewardship reports, and volunteer work.',
  ],
  exploreTrails: 'Explore HF Trails',
} as const;
