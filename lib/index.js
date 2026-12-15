import { createStore, StoreError } from './store.js'

const name = 'dsh-sticky-notes'
// `connection` supplies the authenticated Fetch route registry; the route is then
// covered by the same browser authentication as every other /api endpoint.
const inject = ['connection']

const API_PATH = '/api/sticky-notes'
// Pre-1.1.0 releases registered this unauthenticated prefix route directly on webServer.
// An exact route here shadows it while an old plugin instance is still alive (the old
// cleanup was never registered as an effect); after the next restart the route is gone.
const LEGACY_API_PATH = '/api/paopaocat-notes'
const MAX_BODY_BYTES = 256 * 1024
const TICK_INTERVAL_MS = 5000

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  })
}

function errorResponse(err) {
  if (err instanceof StoreError) {
    return jsonResponse({ error: err.message, code: err.code }, err.status)
  }
  console.error('[sticky-notes] request failed:', err)
  return jsonResponse({ error: '服务器内部错误', code: 'INTERNAL' }, 500)
}

async function handleRequest(request, store) {
  let text
  try {
    text = await request.text()
  } catch {
    return jsonResponse({ error: '无法读取请求内容', code: 'BAD_REQUEST' }, 400)
  }
  if (Buffer.byteLength(text, 'utf8') > MAX_BODY_BYTES) {
    return jsonResponse({ error: '请求内容过大', code: 'TOO_LARGE' }, 413)
  }
  let body
  try {
    body = JSON.parse(text)
  } catch {
    return jsonResponse({ error: '请求不是有效的 JSON', code: 'INVALID_JSON' }, 400)
  }
  if (!body || typeof body !== 'object' || typeof body.endpoint !== 'string') {
    return jsonResponse({ error: '缺少有效的 endpoint', code: 'BAD_REQUEST' }, 400)
  }
  try {
    return jsonResponse(store.handle(body.endpoint, body.payload))
  } catch (err) {
    return errorResponse(err)
  }
}

function apply(ctx) {
  const store = createStore()
  ctx.effect(() => {
    const timer = setInterval(() => {
      try {
        store.tick()
      } catch (err) {
        console.error('[sticky-notes] reminder tick failed:', err)
      }
    }, TICK_INTERVAL_MS)
    const removeRoute = ctx.connection.fetch.register({
      path: API_PATH,
      methods: ['POST'],
      requestBody: 'buffered',
      fetch: request => handleRequest(request, store),
    })
    return () => {
      clearInterval(timer)
      return removeRoute()
    }
  }, 'sticky-notes: authenticated API route and reminder timer')

  // Best-effort shim for a process that still hosts the old, unauthenticated route.
  // `webServer` is optional so the plugin stays usable on carriers without it.
  ctx.inject(['webServer'], webCtx => {
    webCtx.effect(() => webCtx.webServer.register({
      kind: 'exact',
      path: LEGACY_API_PATH,
      handler: (_req, res) => {
        res.writeHead(410, {
          'content-type': 'application/json; charset=utf-8',
          'cache-control': 'no-store',
        })
        res.end(JSON.stringify({ error: '旧版便签接口已停用，请刷新页面加载新版插件', code: 'GONE' }))
      },
    }), 'sticky-notes: retired legacy route guard')
  })
}

export { apply, inject, name }
