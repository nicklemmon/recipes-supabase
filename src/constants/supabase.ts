import { createClient } from '@supabase/supabase-js'
import { env } from './env'

/** Supabase client */
export const supabase = createClient(env.supabaseUrl, env.supabaseClientKey)
