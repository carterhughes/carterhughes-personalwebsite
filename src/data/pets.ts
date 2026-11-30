export interface PetProfile {
  slug: 'atlas' | 'esri' | 'lily' | 'ozark';
  name: string;
  species: string;
  breed: string;
  born: string;
  adopted?: string;
  passed?: string;
  inMemoriam?: boolean;
  weight?: string;
  bio: string;
  photoUrls: string[];
}

export const SHARED_PET_ALBUM_URL =
  'https://photos.app.goo.gl/nksBKGGmRbuPaMp26';

export const PET_PROFILES: PetProfile[] = [
  {
    slug: 'atlas',
    name: 'Atlas',
    species: 'Dog',
    breed: 'Border Collie / German Shepherd mix',
    born: '~3/2020',
    adopted: '~6/2020',
    weight: '~70 lbs',
    bio: 'Big-hearted tug-of-war champ and bed hog who greets everyone like a buddy and claims the best spot at the foot or side of the bed.',
    photoUrls: [
      'https://photos.app.goo.gl/rCP9Hijdhx15jLfN9',
      'https://photos.app.goo.gl/RifZF4QFvhtwPkAu8',
    ],
  },
  {
    slug: 'esri',
    name: 'Esri',
    species: 'Dog',
    breed: 'Rat Terrier',
    born: '12/22/2025',
    adopted: '5/16/2026',
    weight: '~30 lbs',
    bio: 'High-energy little Terrier with big enthusiasm, a love for roughhousing and blankets, and a knack for needing help burrowing under the covers.',
    photoUrls: [
      'https://photos.app.goo.gl/oF4WctoXZKShE1Tf9',
      'https://photos.app.goo.gl/JZ6LEYvCDdCgMV5z5',
    ],
  },
  {
    slug: 'lily',
    name: 'Lily',
    species: 'Cat',
    breed: 'Tabby',
    born: '~1/2007',
    adopted: 'Summer ~2008',
    bio: 'Classic tabby veteran who has been part of the crew since Kirsten was fifteen and brings plenty of seasoned cat energy to the house.',
    photoUrls: [
      'https://photos.app.goo.gl/bPYwvGfQ9zcf1WKz7',
      'https://photos.app.goo.gl/DXGdvx9rmC33erzR7',
    ],
  },
  {
    slug: 'ozark',
    name: 'Ozark',
    species: 'Dog',
    breed: 'Pitbull mix',
    born: '~3/2020',
    adopted: '~5/2020',
    passed: '4/27/2026',
    inMemoriam: true,
    bio: 'Much-loved pitbull mix who joined the family in spring 2020 and is remembered fondly across our trails and home.',
    photoUrls: [
      'https://photos.app.goo.gl/HVqQi9pqcsje9V9f6',
      'https://photos.app.goo.gl/ASFCFutUkrYrewRp8',
    ],
  },
];
