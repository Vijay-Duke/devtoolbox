import assert from 'node:assert/strict'
import test from 'node:test'
import { sanitizeEmailHTML, createSafeEmailPreview } from './email-sanitizer.js'

test('keeps text and links intact when they contain words that look like attributes', () => {
  const html = '<p>Metadata: online = yes</p><a href="https://example.org/data:report">Report</a>'
  assert.equal(sanitizeEmailHTML(html), html)
})

test('keeps images hosted on trusted domains and their subdomains', () => {
  for (const src of ['https://github.com/icon.png', 'https://i.imgur.com/photo.png', 'https://GRAVATAR.COM/avatar']) {
    const html = '<img src="' + src + '" alt="Photo">'
    assert.equal(sanitizeEmailHTML(html), html)
  }
})

test('blocks unapproved image sources without removing alt text', () => {
  for (const src of [
    'https://images.example.org/github.com/icon.png',
    'https://notimgur.com/photo.png',
    'https://gravatar.com.example.org/picture',
    '//images.example.org/picture',
    '/local.png',
    'missing'
  ]) {
    const preview = createSafeEmailPreview({ html: '<img src="' + src + '" alt="Photo">' })
    assert.equal(preview.html, '<img alt="Photo">', src)
  }
})

test('keeps basic formatting without sender-controlled CSS or scripts', () => {
  assert.equal(
    sanitizeEmailHTML('<p style="color:blue"><b>Hello</b><script>ignored</script></p>'),
    '<p><b>Hello</b></p>'
  )
})
