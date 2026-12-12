import { describe, it, expect } from 'vitest'
import { expandEnv } from '../../../src/processors/sparql/SessionEnvironment.js'

describe('SessionEnvironment expandEnv', () => {
  const env = { BLOG_SPARQL_USER: 'admin', BLOG_SPARQL_PASSWORD: 's3cret' }

  it('fills ${NAME} placeholders anywhere in the endpoint settings', () => {
    const endpoints = [{ type: 'query', url: 'http://localhost:3031/x/query', credentials: { user: '${BLOG_SPARQL_USER}', password: '${BLOG_SPARQL_PASSWORD}' } }]
    expect(expandEnv(endpoints, env)).toEqual([{ type: 'query', url: 'http://localhost:3031/x/query', credentials: { user: 'admin', password: 's3cret' } }])
  })

  it('leaves plain values alone', () => {
    expect(expandEnv({ a: 'plain', n: 3, b: null }, env)).toEqual({ a: 'plain', n: 3, b: null })
  })

  it('refuses a name that is not set', () => {
    expect(() => expandEnv({ p: '${NOPE}' }, env)).toThrow('${NOPE}')
  })
})
