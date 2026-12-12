/**
 * Text made safe inside a SPARQL string literal ("…" or """…"""): a
 * backslash or quote in it would otherwise end the string or start an escape,
 * and the update fails with HTTP 400. Registered as the nunjucks filter
 * `sparqlString` for update templates: {{ content | sparqlString | safe }}.
 */
export function sparqlString (value) {
    return String(value ?? '')
        .replace(/\\/g, '\\\\')
        .replace(/"/g, '\\"')
        .replace(/'/g, "\\'")
}

export default sparqlString
