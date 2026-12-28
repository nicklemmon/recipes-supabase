import { describe, expect, it } from 'vitest'
import { parseEnv } from '../env-schema'

const VALID = {
  VITE_SUPABASE_PROJECT_URL: 'https://abc123.supabase.co',
  VITE_SUPABASE_CLIENT_KEY: 'anon-key',
}

describe('parseEnv', () => {
  it('returns the variables under friendly names, with mocking off by default', () => {
    expect(parseEnv(VALID)).toEqual({
      supabaseUrl: 'https://abc123.supabase.co',
      supabaseClientKey: 'anon-key',
      apiMocking: false,
    })
  })

  it('turns mocking on only for the string "true"', () => {
    expect(parseEnv({ ...VALID, VITE_API_MOCKING: 'true' }).apiMocking).toBe(true)
    expect(parseEnv({ ...VALID, VITE_API_MOCKING: 'false' }).apiMocking).toBe(false)
  })

  it('names every missing variable in one error', () => {
    expect(() => parseEnv({})).toThrow(/VITE_SUPABASE_PROJECT_URL[\s\S]*VITE_SUPABASE_CLIENT_KEY/)
  })

  it('rejects the placeholder URL copied from .env.example', () => {
    expect(() =>
      parseEnv({ ...VALID, VITE_SUPABASE_PROJECT_URL: '<project-url-goes-here>' }),
    ).toThrow(/VITE_SUPABASE_PROJECT_URL must be a full http\(s\) URL/)
  })

  it('rejects a blank client key', () => {
    expect(() => parseEnv({ ...VALID, VITE_SUPABASE_CLIENT_KEY: '  ' })).toThrow(
      /VITE_SUPABASE_CLIENT_KEY is required/,
    )
  })

  it('rejects a mocking value other than "true" or "false"', () => {
    expect(() => parseEnv({ ...VALID, VITE_API_MOCKING: 'yes' })).toThrow(/VITE_API_MOCKING/)
  })

  it('only accepts http(s) URLs, including a local Supabase', () => {
    expect(
      parseEnv({ ...VALID, VITE_SUPABASE_PROJECT_URL: 'http://localhost:54321' }).supabaseUrl,
    ).toBe('http://localhost:54321')
    expect(() =>
      parseEnv({ ...VALID, VITE_SUPABASE_PROJECT_URL: 'ftp://abc123.supabase.co' }),
    ).toThrow(/VITE_SUPABASE_PROJECT_URL must be a full http\(s\) URL/)
  })

  it('treats an empty mocking value as not set', () => {
    expect(parseEnv({ ...VALID, VITE_API_MOCKING: '' }).apiMocking).toBe(false)
  })
})
