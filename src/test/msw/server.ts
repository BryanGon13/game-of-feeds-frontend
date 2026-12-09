import { setupServer } from 'msw/node'
import { handlers } from '@/test/msw/handlers'

/** The fake API that answers the app's requests during tests */
export const server = setupServer(...handlers)
