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
