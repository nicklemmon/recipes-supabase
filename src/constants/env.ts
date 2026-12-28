import { parseEnv } from './env-schema'

/** The app's checked environment variables. Read these instead of `import.meta.env`. */
export const env = parseEnv(import.meta.env)
