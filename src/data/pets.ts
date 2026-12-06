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

export const petPageCopy = {
  heading: 'Meet the pet family.',
  introduction:
    'Atlas, Esri, and Lily keep the house lively, while Ozark remains a cherished part of the family.',
  currentHeading: 'Current pets',
  memorialHeading: 'In memory',
  noPhoto: 'No photo set yet',
  breed: 'Breed:',
  born: 'Born:',
  adopted: 'Adopted:',
  passed: 'Passed:',
  weight: 'Weight:',
  previousPhoto: 'Previous photo',
  nextPhoto: 'Next photo',
} as const;

export const PET_PROFILES: PetProfile[] = [
  {
    slug: 'atlas',
    name: 'Atlas',
    species: 'Dog',
    breed: 'Border Collie / German Shepherd mix',
    born: '~3/2020',
    adopted: '~6/2020',
    weight: '~70 lbs',
    bio: 'Big-hearted tug-of-war champ and bed hog who greets everyone like a friend and acts like he has never eaten regardless how recent the last meal was.',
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
    bio: 'High-energy little Terrier with a love for roughhousing and playing with every toy at once, and a knack for needing help burrowing under the covers.',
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
    adopted: '~6/2008',
    bio: 'Small mouthy tabby who was the original pet around the house and does not let you forget it, demanding queen treatment from everyone including guests.',
    photoUrls: [
      'https://photos.app.goo.gl/bPYwvGfQ9zcf1WKz7',
      'https://photos.app.goo.gl/DXGdvx9rmC33erzR7',
    ],
  },
  {
    slug: 'ozark',
    name: 'Ozark',
    species: 'Dog',
    breed: 'Hound / Pitbull mix',
    born: '~3/2020',
    adopted: '~5/2020',
    weight: '~65 lbs',
    passed: '4/27/2026',
    inMemoriam: true,
    bio: 'Rambunctious hound / pitbull mix that was a wrecking ball of energy and big loving feelings who left a lasting impression on everyone he met.',
    photoUrls: [
      'https://photos.app.goo.gl/HVqQi9pqcsje9V9f6',
      'https://photos.app.goo.gl/ASFCFutUkrYrewRp8',
    ],
  },
];
