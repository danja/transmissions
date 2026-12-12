import path from 'path'
import { execFileSync } from 'child_process'

/**
 * When an entry was written and last changed, for ordering a blog.
 *
 * A file's own times are no use for that: a fresh clone (or a copy to a new
 * machine) gives every file the same date. So, in order of preference:
 *
 *   created:  the date the file name starts with (2024-05-30_fuseki-time.md),
 *             else the file's first git commit, else the file's birth time
 *   modified: the file's last git commit, else its modification time
 *
 * Dates are ISO strings. A date from a file name is that day at 00:00 UTC.
 */

const NAME_DATE = /^(\d{4}-\d{2}-\d{2})(?![\d])/

export function dateFromName (filePath) {
  const m = path.basename(String(filePath ?? '')).match(NAME_DATE)
  if (!m) return null
  const d = new Date(`${m[1]}T00:00:00Z`)
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== m[1] ? null : d.toISOString()
}

/** → { first, last } commit dates (ISO) of a file, or null outside git or before its first commit. */
export function gitDates (filePath, { run = execFileSync } = {}) {
  try {
    const out = run('git', ['log', '--format=%aI', '--', path.basename(filePath)], { cwd: path.dirname(filePath), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
    const dates = out.split('\n').map(s => s.trim()).filter(Boolean)
    if (!dates.length) return null
    return { first: new Date(dates[dates.length - 1]).toISOString(), last: new Date(dates[0]).toISOString() }
  } catch {
    return null
  }
}

/** stats: { created, modified } Date objects from the file system (FileReader's meta). */
export function entryDates (filePath, stats, { run, now = new Date() } = {}) {
  const git = gitDates(filePath, { run })
  const named = dateFromName(filePath)
  const created = named ?? git?.first ?? stats.created.toISOString()
  let modified = git?.last ?? stats.modified.toISOString()
  if (modified < created) modified = created
  return { read: now.toISOString(), created, modified }
}
