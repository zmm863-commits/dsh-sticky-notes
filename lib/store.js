import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

export const NOTE_COLORS = ['red', 'blue', 'yellow']
export const MAX_CONTENT_LENGTH = 20000

/** Error with a stable machine-readable code the HTTP layer maps to a status. */
export class StoreError extends Error {
  constructor(code, status, message) {
    super(message)
    this.name = 'StoreError'
    this.code = code
    this.status = status
  }
}

/** Data file location: `$DSH_HOME/paopaocat-notes.json` (legacy name kept for upgrades). */
export function defaultDataPath() {
  const home = process.env.DSH_HOME || join(homedir(), '.dsh')
  return join(home, 'paopaocat-notes.json')
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value)
}

function isPin(value) {
  return typeof value === 'string' && /^\d{3}$/.test(value)
}

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

function cleanPosition(pos) {
  if (!pos || typeof pos !== 'object') return null
  if (!isFiniteNumber(pos.x) || !isFiniteNumber(pos.y)) return null
  return { x: Math.round(pos.x), y: Math.round(pos.y) }
}

/** Normalize one persisted record; legacy records without `reminderAcked` count as acknowledged. */
function normalizeNote(raw, now) {
  if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string' || raw.id === '') return null
  const reminderAt = isFiniteNumber(raw.reminderAt) ? raw.reminderAt : null
  const reminderFired = raw.reminderFired === true
  let reminderAcked
  if (typeof raw.reminderAcked === 'boolean') reminderAcked = raw.reminderAcked
  else reminderAcked = reminderFired // legacy data: fired meant it was already shown
  return {
    id: raw.id,
    content: typeof raw.content === 'string' ? raw.content.slice(0, MAX_CONTENT_LENGTH) : '',
    color: NOTE_COLORS.includes(raw.color) ? raw.color : 'blue',
    pinned: raw.pinned === true,
    createdAt: isFiniteNumber(raw.createdAt) ? raw.createdAt : now,
    updatedAt: isFiniteNumber(raw.updatedAt) ? raw.updatedAt : now,
    reminderAt,
    reminderFired: reminderAt === null ? false : reminderFired,
    reminderAcked: reminderAt === null ? false : reminderAcked,
    pin: isPin(raw.pin) ? raw.pin : null,
    pinSetAt: isFiniteNumber(raw.pinSetAt) ? raw.pinSetAt : (isPin(raw.pin) ? now : null),
  }
}

/** Public shape: never exposes the PIN and withholds content while a PIN is set. */
function publicNote(note) {
  const locked = note.pin !== null
  return {
    id: note.id,
    content: locked ? '' : note.content,
    color: note.color,
    pinned: note.pinned,
    createdAt: note.createdAt,
    updatedAt: note.updatedAt,
    reminderAt: note.reminderAt,
    reminderFired: note.reminderFired,
    reminderAcked: note.reminderAcked,
    pinSetAt: note.pinSetAt,
    locked,
  }
}

/** Shape returned to a caller that has proven the PIN (or to a note without one). */
function revealedNote(note) {
  return { ...publicNote(note), content: note.content }
}

/**
 * Create the sticky-notes store.
 * @param {{ filePath?: string, now?: () => number }} [options]
 */
export function createStore(options = {}) {
  const filePath = options.filePath || defaultDataPath()
  const now = options.now || (() => Date.now())

  /** @type {Array<ReturnType<typeof normalizeNote> & object>} */
  let notes = []
  /** @type {{ x: number, y: number } | null} */
  let savedPos = null

  function load() {
    if (!existsSync(filePath)) return
    let text
    try {
      text = readFileSync(filePath, 'utf8')
    } catch (err) {
      console.error('[sticky-notes] cannot read data file:', err?.message || err)
      return
    }
    let data
    try {
      data = JSON.parse(text)
    } catch (err) {
      // Keep the unreadable file instead of overwriting it on the next save.
      try {
        const backup = `${filePath}.corrupt-${Date.now()}`
        copyFileSync(filePath, backup)
        console.error(`[sticky-notes] data file is not valid JSON; preserved as ${backup}`)
      } catch (copyErr) {
        console.error('[sticky-notes] cannot back up corrupt data file:', copyErr?.message || copyErr)
      }
      return
    }
    if (!data || typeof data !== 'object') return
    if (Array.isArray(data.notes)) {
      const stamp = now()
      notes = data.notes.map(raw => normalizeNote(raw, stamp)).filter(Boolean)
    }
    savedPos = cleanPosition(data.savedPos)
  }

  function persist() {
    try {
      const dir = dirname(filePath)
      if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
      const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`
      writeFileSync(tmp, JSON.stringify({ notes, savedPos }, null, 2), { encoding: 'utf8', mode: 0o600 })
      renameSync(tmp, filePath)
    } catch (err) {
      throw new StoreError('STORAGE', 500, '保存便签数据失败：' + (err?.message || String(err)))
    }
  }

  function findNote(id) {
    const note = notes.find(n => n.id === id)
    if (!note) throw new StoreError('NOT_FOUND', 404, '便签不存在，可能已被删除')
    return note
  }

  function assertReadAccess(note, pin) {
    if (note.pin === null) return
    if (!isPin(pin)) throw new StoreError('PIN_REQUIRED', 403, '这条便签需要密码')
    if (pin !== note.pin) throw new StoreError('BAD_PIN', 403, '密码错误')
  }

  function requireContent(value) {
    if (typeof value !== 'string') throw new StoreError('BAD_REQUEST', 400, '便签内容格式不正确')
    if (value.length > MAX_CONTENT_LENGTH) throw new StoreError('BAD_REQUEST', 400, `便签内容不能超过 ${MAX_CONTENT_LENGTH} 字`)
    return value
  }

  function validateReminder(value) {
    if (value === null) return null
    if (!isFiniteNumber(value) || value <= 0) throw new StoreError('BAD_REQUEST', 400, '提醒时间格式不正确')
    return value
  }

  function validateColor(value) {
    if (!NOTE_COLORS.includes(value)) throw new StoreError('BAD_REQUEST', 400, '便签颜色不正确')
    return value
  }

  function fireDueReminders() {
    const stamp = now()
    let changed = false
    for (const note of notes) {
      if (note.reminderAt !== null && !note.reminderFired && note.reminderAt <= stamp) {
        note.reminderFired = true
        note.reminderAcked = false
        changed = true
      }
    }
    if (changed) persist()
  }

  /**
   * Run one API endpoint against the store.
   * @param {string} endpoint
   * @param {Record<string, any>} [payload]
   */
  function handle(endpoint, payload = {}) {
    const body = payload && typeof payload === 'object' ? payload : {}
    switch (endpoint) {
      case 'list':
        return { notes: notes.map(publicNote) }

      case 'getSavedPos':
        return { pos: savedPos ? { ...savedPos } : null }

      case 'savePos': {
        savedPos = cleanPosition(body.pos)
        persist()
        return { ok: true, pos: savedPos ? { ...savedPos } : null }
      }

      case 'create': {
        const content = requireContent(body.content)
        if (content.trim() === '') throw new StoreError('BAD_REQUEST', 400, '便签内容不能为空')
        const color = body.color === undefined ? 'blue' : validateColor(body.color)
        const reminderAt = body.reminderAt === undefined ? null : validateReminder(body.reminderAt)
        const stamp = now()
        const note = {
          id: newId(),
          content,
          color,
          pinned: false,
          createdAt: stamp,
          updatedAt: stamp,
          reminderAt,
          reminderFired: false,
          reminderAcked: false,
          pin: null,
          pinSetAt: null,
        }
        notes.unshift(note)
        persist()
        return { note: revealedNote(note) }
      }

      case 'update': {
        const note = findNote(body.id)
        assertReadAccess(note, body.pin)
        if (body.content !== undefined) note.content = requireContent(body.content)
        if (body.color !== undefined) note.color = validateColor(body.color)
        if (body.reminderAt !== undefined) {
          const reminderAt = validateReminder(body.reminderAt)
          if (reminderAt !== note.reminderAt) {
            note.reminderAt = reminderAt
            note.reminderFired = false
            note.reminderAcked = false
          }
        }
        note.updatedAt = now()
        persist()
        return { note: revealedNote(note) }
      }

      case 'setPin': {
        const note = findNote(body.id)
        const nextPin = body.pin === null ? null : body.pin
        if (nextPin !== null && !isPin(nextPin)) throw new StoreError('BAD_REQUEST', 400, '密码必须是三位数字')
        if (note.pin !== null) assertReadAccess(note, body.currentPin)
        else if (nextPin === null) return { note: publicNote(note) } // removing a PIN that is not set is a no-op
        note.pin = nextPin
        note.pinSetAt = nextPin === null ? null : now()
        note.updatedAt = now()
        persist()
        return { note: publicNote(note) }
      }

      case 'unlock': {
        const note = findNote(body.id)
        if (note.pin !== null) {
          if (!isPin(body.pin)) throw new StoreError('BAD_PIN', 403, '密码错误')
          if (body.pin !== note.pin) throw new StoreError('BAD_PIN', 403, '密码错误')
        }
        return { note: revealedNote(note) }
      }

      case 'delete': {
        const note = findNote(body.id)
        assertReadAccess(note, body.pin)
        notes = notes.filter(n => n.id !== note.id)
        persist()
        return { ok: true }
      }

      case 'togglePin': {
        const note = findNote(body.id)
        note.pinned = !note.pinned
        note.updatedAt = now()
        persist()
        return { note: publicNote(note) }
      }

      case 'getPendingReminders':
        fireDueReminders()
        return {
          reminders: notes
            .filter(n => n.reminderAt !== null && n.reminderFired && !n.reminderAcked)
            .map(n => ({
              id: n.id,
              content: n.pin !== null ? '' : n.content,
              locked: n.pin !== null,
              firedAt: n.reminderAt,
            })),
        }

      case 'acknowledgeReminder': {
        const note = notes.find(n => n.id === body.id)
        if (note) {
          note.reminderAcked = true
          persist()
        }
        return { ok: true }
      }

      default:
        throw new StoreError('BAD_REQUEST', 400, '未知操作：' + String(endpoint))
    }
  }

  load()

  return {
    filePath,
    handle,
    tick: fireDueReminders,
    /** Test/debug view without mutating the public API. */
    snapshot: () => JSON.parse(JSON.stringify({ notes, savedPos })),
  }
}
