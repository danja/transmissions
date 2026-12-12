import { describe, it, expect } from 'vitest'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { execFileSync } from 'child_process'
import { dateFromName, gitDates, entryDates } from '../../../../src/processors/postcraft/entryDates.js'

const stats = { created: new Date('2026-12-12T09:00:00Z'), modified: new Date('2026-12-12T09:00:00Z') }
const NOW = new Date('2026-12-12T10:00:00Z')

describe('entryDates', () => {
  it('reads a date from the start of the file name only', () => {
    expect(dateFromName('/x/content/raw/entries/2024-05-30_fuseki-time.md')).toBe('2024-05-30T00:00:00.000Z')
    expect(dateFromName('/x/journal/2024-10-17.md')).toBe('2024-10-17T00:00:00.000Z')
    expect(dateFromName('/x/2024-05-30/about.md')).toBeNull()
    expect(dateFromName('/x/articles/adhd.md')).toBeNull()
    expect(dateFromName('/x/2024-02-31_bad.md')).toBeNull()
  })

  it('prefers the file name, then git, then the file times', () => {
    const run = () => '2025-03-02T10:00:00+00:00\n2024-06-01T08:00:00+00:00\n'
    expect(entryDates('/x/2024-05-30_post.md', stats, { run, now: NOW })).toEqual({ read: NOW.toISOString(), created: '2024-05-30T00:00:00.000Z', modified: '2025-03-02T10:00:00.000Z' })
    expect(entryDates('/x/about.md', stats, { run, now: NOW })).toMatchObject({ created: '2024-06-01T08:00:00.000Z', modified: '2025-03-02T10:00:00.000Z' })
    const noGit = () => { throw new Error('not a git repository') }
    expect(entryDates('/x/about.md', stats, { run: noGit, now: NOW })).toMatchObject({ created: '2026-12-12T09:00:00.000Z', modified: '2026-12-12T09:00:00.000Z' })
    // Never modified before it was created.
    expect(entryDates('/x/2024-05-30_post.md', stats, { run: () => '2024-01-01T00:00:00Z\n', now: NOW }).modified).toBe('2024-05-30T00:00:00.000Z')
  })

  it('reads the first and last commit of a real file', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'entry-dates-'))
    const git = (...a) => execFileSync('git', a, { cwd: dir, env: { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' } })
    git('init', '-q')
    const file = path.join(dir, 'about.md')
    fs.writeFileSync(file, 'one')
    git('add', '.'); git('commit', '-q', '-m', 'a', '--date', '2023-01-02T03:04:05Z')
    fs.writeFileSync(file, 'two')
    git('commit', '-q', '-am', 'b', '--date', '2024-05-06T07:08:09Z')
    expect(gitDates(file)).toEqual({ first: '2023-01-02T03:04:05.000Z', last: '2024-05-06T07:08:09.000Z' })
    expect(gitDates(path.join(dir, 'new.md'))).toBeNull()
  })
})
