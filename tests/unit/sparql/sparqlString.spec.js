import { describe, it, expect } from 'vitest'
import nunjucks from 'nunjucks'
import { sparqlString } from '../../../src/processors/sparql/sparqlString.js'

describe('sparqlString', () => {
  it('escapes backslashes and quotes for a SPARQL literal', () => {
    expect(sparqlString('C:\\path "quoted" it\'s')).toBe('C:\\\\path \\"quoted\\" it\\\'s')
    expect(sparqlString('a """ b')).toBe('a \\"\\"\\" b')
    expect(sparqlString(undefined)).toBe('')
  })

  it('works as a nunjucks filter in an update template', () => {
    const env = new nunjucks.Environment(null, { autoescape: true })
    env.addFilter('sparqlString', sparqlString)
    const out = env.renderString('<x> :html """{{ content | sparqlString | safe }}"""', { content: '<p>a\\b "c"</p>' })
    expect(out).toBe('<x> :html """<p>a\\\\b \\"c\\"</p>"""')
  })
})
