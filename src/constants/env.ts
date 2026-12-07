import { z } from 'zod'

const EnvSchema = z
  .object({
    VITE_SUPABASE_PROJECT_URL: z.url({
      protocol: /^https?$/,
      error: 'must be a full http(s) URL, such as https://<project-ref>.supabase.co',
    }),
    VITE_SUPABASE_CLIENT_KEY: z.string({ error: 'is required' }).trim().min(1, 'is required'),
    VITE_API_MOCKING: z
      .enum(['true', 'false'], { error: 'must be "true" or "false" when set' })
      .optional(),
  })
  .transform((raw) => ({
    supabaseUrl: raw.VITE_SUPABASE_PROJECT_URL,
    supabaseClientKey: raw.VITE_SUPABASE_CLIENT_KEY,
    apiMocking: raw.VITE_API_MOCKING === 'true',
  }))

export type Env = z.infer<typeof EnvSchema>

/**
 * Checks the app's environment variables and returns them typed. Throws one error that names
 * every missing or invalid variable, so a bad `.env` fails at start-up with a clear message.
 */
export function parseEnv(raw: Record<string, unknown>): Env {
  const result = EnvSchema.safeParse(raw)

  if (!result.success) {
    const problems = result.error.issues.map(
      (issue) => `- ${issue.path.join('.')} ${issue.message}`,
    )

    throw new Error(
      ['Invalid environment variables. Check your .env file (see .env.example):', ...problems].join(
        '\n',
      ),
    )
  }

  return result.data
}

/** The app's checked environment variables. Read these instead of `import.meta.env`. */
export const env = parseEnv(import.meta.env)
