/**
 * Made-up API data for tests. Shapes match what the Django API returns,
 * so the same objects can be reused across many tests.
 */

export const currentUser = {
  pk: 1,
  username: 'jon.snow',
  email: '',
  first_name: '',
  last_name: '',
  profile_id: 1,
  profile_image: 'https://res.cloudinary.com/demo/image/upload/default_profile.jpg',
}

export const houses = [
  { id: 1, name: 'Stark', description: 'Winter is coming.' },
  { id: 2, name: 'Lannister', description: 'Hear me roar!' },
  { id: 3, name: 'Targaryen', description: 'Fire and blood.' },
]

export const posts = [
  {
    id: 1,
    owner: 'daenerys',
    is_owner: false,
    profile_id: 2,
    profile_image: 'https://res.cloudinary.com/demo/image/upload/daenerys.jpg',
    image: 'https://res.cloudinary.com/demo/image/upload/dragonstone.jpg',
    caption: 'Fire and blood, and a really good sunset.',
    like_id: null,
    likes_count: 4600,
    comments_count: 230,
    created_at: '09 Dec 2026',
    updated_at: '09 Dec 2026',
  },
]

/** Wraps a list the way Django REST Framework paginates it */
export function paginated<T>(results: T[]) {
  return { count: results.length, next: null, previous: null, results }
}
