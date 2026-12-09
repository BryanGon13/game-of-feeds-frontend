/** Every page's address in one place, so links never have typos */
export const paths = {
  home: '/',
  following: '/following',
  liked: '/liked',
  houses: '/houses',
  newPost: '/posts/new',
  post: (id: number | string) => `/posts/${id}`,
  editPost: (id: number | string) => `/posts/${id}/edit`,
  profile: (id: number | string) => `/profiles/${id}`,
  editProfile: (id: number | string) => `/profiles/${id}/edit`,
  signIn: '/signin',
  signUp: '/signup',
} as const
