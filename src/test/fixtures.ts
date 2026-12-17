import type { Comment, House, Paginated, Post, Profile, User } from '@/api/schemas'

/**
 * Made-up API data for tests. The types come from the API schemas,
 * so if the API shape changes, these fail to compile until they're updated.
 */

export const currentUser: User = {
  pk: 1,
  username: 'jon.snow',
  email: '',
  first_name: '',
  last_name: '',
  profile_id: 1,
  profile_image: 'https://res.cloudinary.com/demo/image/upload/default_profile.jpg',
}

export const houses: House[] = [
  {
    id: 1,
    name: 'Stark',
    description: 'The north remembers the cold.',
    members_count: 12,
    posts_count: 340,
  },
  {
    id: 2,
    name: 'Lannister',
    description: 'Gold, lions and long memories.',
    members_count: 1,
    posts_count: 2,
  },
  {
    id: 3,
    name: 'Targaryen',
    description: 'Ash, embers and old dragons.',
    members_count: 0,
    posts_count: 0,
  },
]

export const profile: Profile = {
  id: 1,
  owner: 'jon.snow',
  username: 'jon.snow',
  display_name: 'Jon Snow',
  bio: 'I know nothing.',
  house: 1,
  house_name: 'Stark',
  profile_image: 'https://res.cloudinary.com/demo/image/upload/jon.jpg',
  created_at: '09 Dec 2026',
  updated_at: '09 Dec 2026',
  is_owner: true,
  following_id: null,
  posts_count: 46,
  followers_count: 2800,
  following_count: 526,
}

export const posts: Post[] = [
  {
    id: 1,
    owner: 'daenerys',
    is_owner: false,
    profile_id: 2,
    profile_image: 'https://res.cloudinary.com/demo/image/upload/daenerys.jpg',
    image: 'https://res.cloudinary.com/demo/image/upload/dragonstone.jpg',
    title: 'Dragonstone at Dusk',
    caption: 'Fire and blood, and a really good sunset.',
    likes: [],
    like_id: null,
    likes_count: 4600,
    comments_count: 230,
    created_at: '09 Dec 2026',
    updated_at: '09 Dec 2026',
  },
  {
    id: 2,
    owner: 'jon.snow',
    is_owner: true,
    profile_id: 1,
    profile_image: '',
    image: 'https://res.cloudinary.com/demo/image/upload/the-wall.jpg',
    caption: 'Cold up here.',
    likes: [],
    like_id: 7,
    likes_count: 1200,
    comments_count: 84,
    created_at: '08 Dec 2026',
    updated_at: '08 Dec 2026',
  },
]

export const comments: Comment[] = [
  {
    id: 1,
    owner: 'tyrion',
    is_owner: false,
    profile_id: 3,
    profile_image: 'https://res.cloudinary.com/demo/image/upload/tyrion.jpg',
    post: 1,
    content: 'Wine first, then wisdom.',
    created_at: '1 hour ago',
    updated_at: '1 hour ago',
  },
]

/** Wraps a list the way Django REST Framework paginates it */
export function paginated<T>(results: T[]): Paginated<T> {
  return { count: results.length, next: null, previous: null, results }
}
