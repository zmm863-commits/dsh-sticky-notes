import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, existsSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { apply, inject, name } from '../lib/index.js'

function makeHost(home) {
  const previous = process.env.DSH_HOME
  process.env.DSH_HOME = home
  const routes = []
  const disposers = []
  const legacyRoutes = []
  const ctx = {
    effect(callback, label) {
      const disposer = callback()
      disposers.push(typeof disposer === 'function' ? disposer : () => {})
      return () => {}
    },
    inject(deps, callback) {
      if (deps.includes('webServer')) callback(ctx)
    },
    connection: {
      fetch: {
        register(route) {
          routes.push(route)
          return async () => {
            const index = routes.indexOf(route)
            if (index >= 0) routes.splice(index, 1)
          }
        },
      },
    },
    webServer: {
      register(route) {
        legacyRoutes.push(route)
        return () => {
          const index = legacyRoutes.indexOf(route)
          if (index >= 0) legacyRoutes.splice(index, 1)
        }
      },
    },
  }
  apply(ctx)
  return {
    route: routes[0],
    legacyRoute: legacyRoutes[0],
    async dispose() {
      for (const disposer of disposers.reverse()) await disposer()
      if (previous === undefined) delete process.env.DSH_HOME
      else process.env.DSH_HOME = previous
    },
  }
}

async function call(route, body) {
  const request = new Request('http://localhost/api/sticky-notes', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
  const response = await route.fetch(request)
  const text = await response.text()
  let json = null
  try { json = JSON.parse(text) } catch {}
  return { status: response.status, json, headers: response.headers }
}

test('host registers an authenticated connection Fetch route', async () => {
  assert.deepEqual(inject, ['connection'])
  assert.equal(name, 'dsh-sticky-notes')
  const home = mkdtempSync(join(tmpdir(), 'sticky-host-'))
  const host = makeHost(home)
  try {
    // the retired unauthenticated path is shadowed by an exact 410 route
    assert.equal(host.legacyRoute.kind, 'exact')
    assert.equal(host.legacyRoute.path, '/api/paopaocat-notes')
    const legacyStatus = await new Promise(resolve => {
      const res = { writeHead(status) { this.status = status }, end() { resolve(this.status) } }
      host.legacyRoute.handler({ method: 'POST' }, res)
    })
    assert.equal(legacyStatus, 410)
    assert.equal(host.route.path, '/api/sticky-notes')
    assert.deepEqual(host.route.methods, ['POST'])
    assert.equal(host.route.requestBody, 'buffered')
    const created = await call(host.route, { endpoint: 'create', payload: { content: 'hi', color: 'blue' } })
    assert.equal(created.status, 200)
    assert.equal(created.json.note.content, 'hi')
    assert.equal(created.headers.get('cache-control'), 'no-store')
    assert.ok(created.headers.get('content-type').includes('application/json'))
    assert.equal(existsSync(join(home, 'paopaocat-notes.json')), true)

    const listed = await call(host.route, { endpoint: 'list' })
    assert.equal(listed.status, 200)
    assert.equal(listed.json.notes.length, 1)

    // PIN-protected content is never sent in list responses
    await call(host.route, { endpoint: 'setPin', payload: { id: listed.json.notes[0].id, pin: '246' } })
    const lockedList = await call(host.route, { endpoint: 'list' })
    assert.equal(lockedList.json.notes[0].locked, true)
    assert.equal(lockedList.json.notes[0].content, '')
    assert.equal(JSON.stringify(lockedList.json).includes('246'), false)

    const badPin = await call(host.route, { endpoint: 'unlock', payload: { id: lockedList.json.notes[0].id, pin: '000' } })
    assert.equal(badPin.status, 403)
    assert.equal(badPin.json.code, 'BAD_PIN')
  } finally {
    await host.dispose()
    assert.equal(readFileSync(join(home, 'paopaocat-notes.json'), 'utf8').includes('"notes"'), true)
  }
})

test('host maps malformed and oversized requests to JSON errors', async () => {
  const home = mkdtempSync(join(tmpdir(), 'sticky-host-'))
  const host = makeHost(home)
  try {
    const malformed = await call(host.route, '{oops')
    assert.equal(malformed.status, 400)
    assert.equal(malformed.json.code, 'INVALID_JSON')

    const noEndpoint = await call(host.route, { payload: {} })
    assert.equal(noEndpoint.status, 400)
    assert.equal(noEndpoint.json.code, 'BAD_REQUEST')

    const unknown = await call(host.route, { endpoint: 'explode' })
    assert.equal(unknown.status, 400)
    assert.equal(unknown.json.code, 'BAD_REQUEST')

    const large = await call(host.route, { endpoint: 'create', payload: { content: 'x'.repeat(300 * 1024) } })
    assert.equal(large.status, 413)
    assert.equal(large.json.code, 'TOO_LARGE')

    const missing = await call(host.route, { endpoint: 'update', payload: { id: 'nope', content: 'x' } })
    assert.equal(missing.status, 404)
    assert.equal(missing.json.code, 'NOT_FOUND')
  } finally {
    await host.dispose()
  }
})
