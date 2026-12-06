const goodreadsUserId = '196791379';
const goodreadsProfileUrl =
  `https://www.goodreads.com/user/show/${goodreadsUserId}-carter-hughes`;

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
  connect: {
    href: '/connect',
    label: 'Connect',
    title: 'Connect | Carter Hughes',
    description:
      'Contact Carter Hughes about data and spatial engineering, speaking opportunities, trail stewardship, and civic technology.',
    searchCategory: 'Page',
    navigation: 'primary',
  },
  projects: {
    href: '/projects',
    label: 'Projects',
    title: 'Projects | Carter Hughes',
    description:
      'Data engineering and geospatial projects for public-sector systems, trails, and community work.',
    searchCategory: 'Page',
    navigation: 'primary',
  },
  writing: {
    href: '/blog',
    label: 'Writing',
    title: 'Writing | Carter Hughes',
    description:
      'Technical notes and case studies on data engineering, GIS, lakehouse architecture, and public-sector systems.',
    searchCategory: 'Page',
    navigation: 'primary',
  },
  presentations: {
    href: '/presentations',
    label: 'Presentations',
    title: 'Presentations | Carter Hughes',
    description:
      'Conference presentations and workshops on GIS, data engineering, and public-sector technology.',
    searchCategory: 'Page',
    navigation: 'primary',
  },
  resume: {
    href: '/resume',
    label: 'Resume',
    title: 'Resume | Carter Hughes',
    description:
      'Resume for Carter Hughes, Principal Data Engineer and Spatial Data Architect.',
    searchCategory: 'Page',
    navigation: 'primary',
  },
  listens: {
    href: '/listens',
    label: 'Listens',
    title: 'Podcast Listens | Carter Hughes',
    description:
      'Podcast episodes and shows Carter Hughes has been listening to, powered by Spotify.',
    searchCategory: 'Personal',
    navigation: 'personal',
  },
  reads: {
    href: '/reads',
    label: 'Reads',
    title: 'Reads | Carter Hughes',
    description:
      'Books Carter Hughes is currently reading and highlighting on Goodreads.',
    searchCategory: 'Personal',
    navigation: 'personal',
  },
  pets: {
    href: '/pets',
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
    href: '/go/linkedin',
    description:
      'Professional updates, presentations, and notes on data engineering, GIS, and public-sector systems.',
  },
  {
    name: 'GitHub',
    icon: 'github',
    handle: '@carterhughes',
    href: '/go/github',
    description:
      'Web development, spatial data experiments, automation tools, and the code behind this site.',
  },
  {
    name: 'Facebook',
    icon: 'facebook',
    href: '/go/facebook',
    description:
      'Mostly my dogs, Trail & Town Alliance news, and personal updates.',
  },
  {
    name: 'Instagram',
    icon: 'instagram',
    handle: '@cart3rhugh3s',
    href: '/go/instagram',
    description:
      'Mostly my dogs, Trail & Town Alliance news, and personal updates.',
  },
  {
    name: 'YouTube',
    icon: 'youtube',
    handle: '@carter.hughes',
    href: '/go/youtube',
    description:
      'Conference talks, technical presentations, and occasional outdoor videos.',
  },
  {
    name: 'AllTrails',
    icon: 'alltrails',
    href: '/go/alltrails',
    description:
      'Recorded hikes and saved routes around Harpers Ferry, Bolivar, and nearby parks.',
  },
  {
    name: 'iNaturalist',
    icon: 'inaturalist',
    handle: '@carterhughes286',
    href: '/go/inaturalist',
    description:
      'Plant and wildlife observations recorded in the field.',
  },
  {
    name: 'Goodreads',
    icon: 'goodreads',
    href: '/go/goodreads',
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

export const connectReasons = [
  {
    title: 'Data & spatial engineering',
    description:
      'Discuss data architecture, spatial analytics, public-sector systems, automation, or consulting.',
  },
  {
    title: 'Speaking & workshops',
    description:
      'Invite me to speak, lead a practical workshop, or collaborate on a conference session.',
  },
  {
    title: 'Civic tech & public service',
    description:
      'Connect about civic technology, community stewardship, or public-service projects.',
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
