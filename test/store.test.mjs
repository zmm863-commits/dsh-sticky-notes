import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, writeFileSync, existsSync, statSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createStore, StoreError, MAX_CONTENT_LENGTH } from '../lib/store.js'

function tempFile() {
  const dir = mkdtempSync(join(tmpdir(), 'sticky-notes-'))
  return join(dir, 'notes.json')
}

function assertCode(fn, code) {
  assert.throws(fn, err => err instanceof StoreError && err.code === code)
}

test('create stores a note and list returns it without a pin', () => {
  const filePath = tempFile()
  let now = 1_000
  const store = createStore({ filePath, now: () => now++ })
  const { note } = store.handle('create', { content: 'hello', color: 'red' })
  assert.equal(note.content, 'hello')
  assert.equal(note.color, 'red')
  assert.equal(note.locked, false)
  assert.equal(note.pinSetAt, null)
  assert.equal('pin' in note, false)
  const list = store.handle('list').notes
  assert.equal(list.length, 1)
  assert.deepEqual(Object.keys(list[0]).sort(), [
    'color', 'content', 'createdAt', 'id', 'locked', 'pinSetAt', 'pinned',
    'reminderAcked', 'reminderAt', 'reminderFired', 'updatedAt',
  ])
})

test('create validates input', () => {
  const store = createStore({ filePath: tempFile() })
  assertCode(() => store.handle('create', { content: '   ', color: 'blue' }), 'BAD_REQUEST')
  assertCode(() => store.handle('create', { content: 'x', color: 'green' }), 'BAD_REQUEST')
  assertCode(() => store.handle('create', { content: 'x', reminderAt: 'tomorrow' }), 'BAD_REQUEST')
  assertCode(() => store.handle('create', { content: 'x'.repeat(MAX_CONTENT_LENGTH + 1) }), 'BAD_REQUEST')
  assertCode(() => store.handle('nope'), 'BAD_REQUEST')
})

test('data persists across store instances and the file is owner-only', () => {
  const filePath = tempFile()
  const first = createStore({ filePath, now: () => 5_000 })
  const { note } = first.handle('create', { content: 'persist me', color: 'blue' })
  first.handle('savePos', { pos: { x: 10.4, y: 20.6 } })
  const raw = JSON.parse(readFileSync(filePath, 'utf8'))
  assert.equal(raw.notes.length, 1)
  assert.equal(raw.savedPos.x, 10)
  assert.equal(raw.savedPos.y, 21)
  assert.equal(statSync(filePath).mode & 0o777, 0o600)
  const second = createStore({ filePath, now: () => 6_000 })
  assert.equal(second.handle('list').notes[0].id, note.id)
  assert.equal(second.handle('getSavedPos').pos.y, 21)
})

test('PIN-protected notes hide content and PIN in list until unlocked', () => {
  const filePath = tempFile()
  let now = 100
  const store = createStore({ filePath, now: () => now++ })
  const created = store.handle('create', { content: 'secret', color: 'yellow' }).note
  assert.equal(created.locked, false)

  const pinned = store.handle('setPin', { id: created.id, pin: '123' }).note
  assert.equal(pinned.locked, true)
  assert.equal(pinned.content, '')
  assert.equal('pin' in pinned, false)

  const listed = store.handle('list').notes[0]
  assert.equal(listed.locked, true)
  assert.equal(listed.content, '')
  assert.equal('pin' in listed, false)
  assert.ok(Number.isFinite(listed.pinSetAt))
  assert.equal(JSON.stringify(store.handle('list')).includes('123'), false)

  assertCode(() => store.handle('unlock', { id: created.id, pin: '000' }), 'BAD_PIN')
  assertCode(() => store.handle('unlock', { id: created.id, pin: '12' }), 'BAD_PIN')
  const unlocked = store.handle('unlock', { id: created.id, pin: '123' }).note
  assert.equal(unlocked.content, 'secret')
  assert.equal('pin' in unlocked, false)

  // mutations require the PIN
  assertCode(() => store.handle('update', { id: created.id, content: 'changed' }), 'PIN_REQUIRED')
  assertCode(() => store.handle('update', { id: created.id, content: 'changed', pin: '999' }), 'BAD_PIN')
  assertCode(() => store.handle('delete', { id: created.id }), 'PIN_REQUIRED')
  assertCode(() => store.handle('setPin', { id: created.id, pin: '456' }), 'PIN_REQUIRED')
  assertCode(() => store.handle('setPin', { id: created.id, pin: '456', currentPin: '999' }), 'BAD_PIN')

  const updated = store.handle('update', { id: created.id, content: 'changed', pin: '123' }).note
  assert.equal(updated.content, 'changed')
  assert.equal(updated.locked, true)

  const changedPin = store.handle('setPin', { id: created.id, pin: '456', currentPin: '123' }).note
  assert.equal(changedPin.locked, true)
  assert.ok(changedPin.pinSetAt > listed.pinSetAt)
  assertCode(() => store.handle('unlock', { id: created.id, pin: '123' }), 'BAD_PIN')
  assert.equal(store.handle('unlock', { id: created.id, pin: '456' }).note.content, 'changed')

  const removed = store.handle('setPin', { id: created.id, pin: null, currentPin: '456' }).note
  assert.equal(removed.locked, false)
  assert.equal(removed.content, 'changed')
  assert.equal(removed.pinSetAt, null)
  assert.equal(store.handle('list').notes[0].content, 'changed')

  // removing a PIN that is not set is a harmless no-op
  const noop = store.handle('setPin', { id: created.id, pin: null }).note
  assert.equal(noop.locked, false)

  store.handle('delete', { id: created.id, pin: null })
  assert.equal(store.handle('list').notes.length, 0)
  assertCode(() => store.handle('delete', { id: created.id }), 'NOT_FOUND')
})

test('togglePin changes the order key without touching content', () => {
  const store = createStore({ filePath: tempFile(), now: (() => { let n = 10; return () => n++ })() })
  const a = store.handle('create', { content: 'a' }).note
  const toggled = store.handle('togglePin', { id: a.id }).note
  assert.equal(toggled.pinned, true)
  assert.equal(toggled.content, 'a')
  assert.equal(store.handle('togglePin', { id: a.id }).note.pinned, false)
})

test('saved positions are sanitized', () => {
  const store = createStore({ filePath: tempFile() })
  assert.equal(store.handle('getSavedPos').pos, null)
  store.handle('savePos', { pos: { x: '1', y: 2 } })
  assert.equal(store.handle('getSavedPos').pos, null)
  store.handle('savePos', { pos: { x: 1.4, y: -2 } })
  assert.equal(store.handle('getSavedPos').pos.x, 1)
  assert.equal(store.handle('savePos', { pos: null }).pos, null)
})

test('reminders fire, persist acknowledgement, and survive a restart', () => {
  const filePath = tempFile()
  let now = 1_000
  const store = createStore({ filePath, now: () => now })
  const { note } = store.handle('create', { content: 'ping', reminderAt: 2_000 })
  assert.equal(store.handle('getPendingReminders').reminders.length, 0)

  now = 2_500
  store.tick()
  const pending = store.handle('getPendingReminders').reminders
  assert.equal(pending.length, 1)
  assert.equal(pending[0].content, 'ping')
  assert.equal(pending[0].firedAt, 2_000)
  assert.equal(store.handle('list').notes[0].reminderFired, true)

  // not acknowledged yet: a fresh store instance still reports it
  const restarted = createStore({ filePath, now: () => now })
  assert.equal(restarted.handle('getPendingReminders').reminders.length, 1)
  restarted.handle('acknowledgeReminder', { id: note.id })
  assert.equal(restarted.handle('getPendingReminders').reminders.length, 0)
  assert.equal(restarted.handle('acknowledgeReminder', { id: 'missing' }).ok, true)
})

test('pending reminders for PIN notes never reveal content', () => {
  const filePath = tempFile()
  let now = 1_000
  const store = createStore({ filePath, now: () => now })
  const { note } = store.handle('create', { content: 'classified', reminderAt: 1_500 })
  store.handle('setPin', { id: note.id, pin: '321' })
  now = 2_000
  const pending = store.handle('getPendingReminders').reminders
  assert.equal(pending.length, 1)
  assert.equal(pending[0].content, '')
  assert.equal(pending[0].locked, true)
})

test('editing a reminder resets fired state only when the time changes', () => {
  const filePath = tempFile()
  let now = 1_000
  const store = createStore({ filePath, now: () => now })
  const { note } = store.handle('create', { content: 'x', reminderAt: 2_000 })
  now = 2_500
  store.tick()
  store.handle('update', { id: note.id, content: 'y', reminderAt: 2_000 })
  assert.equal(store.handle('list').notes[0].reminderFired, true)
  store.handle('update', { id: note.id, reminderAt: 9_000 })
  const updated = store.handle('list').notes[0]
  assert.equal(updated.reminderFired, false)
  assert.equal(updated.reminderAcked, false)
  assert.equal(store.handle('getPendingReminders').reminders.length, 0)
})

test('legacy data (no reminderAcked, fired reminders) loads without re-firing', () => {
  const filePath = tempFile()
  writeFileSync(filePath, JSON.stringify({
    notes: [{
      id: 'legacy1', content: 'old note', color: 'blue', pinned: false,
      createdAt: 10, updatedAt: 10, reminderAt: 20, reminderFired: true, pin: null,
    }, {
      id: 'legacy2', content: 'pinned', color: 'yellow', pinned: false,
      createdAt: 11, updatedAt: 11, reminderAt: null, reminderFired: false, pin: '111',
    }],
    savedPos: { x: 5, y: 6 },
  }))
  const store = createStore({ filePath, now: () => 1_000_000 })
  const list = store.handle('list').notes
  assert.equal(list.length, 2)
  assert.equal(list[0].reminderAcked, true)
  assert.equal(store.handle('getPendingReminders').reminders.length, 0)
  // a PIN in legacy data still protects content and the PIN never leaks
  assert.equal(list[1].locked, true)
  assert.equal(list[1].content, '')
  assert.equal(JSON.stringify(list).includes('111'), false)
  assert.equal(store.handle('unlock', { id: 'legacy2', pin: '111' }).note.content, 'pinned')
})

test('a missed reminder is delivered after the store restarts', () => {
  const filePath = tempFile()
  const store = createStore({ filePath, now: () => 1_000 })
  const { note } = store.handle('create', { content: 'offline', reminderAt: 1_100 })
  assert.ok(note.id)
  const restarted = createStore({ filePath, now: () => 5_000 })
  assert.equal(restarted.handle('getPendingReminders').reminders.length, 1)
})

test('corrupt data file is preserved and not silently overwritten', () => {
  const filePath = tempFile()
  writeFileSync(filePath, '{not json')
  const store = createStore({ filePath })
  assert.equal(store.handle('list').notes.length, 0)
  const backups = readdirSync(join(filePath, '..')).filter(name => name.startsWith('notes.json.corrupt-'))
  assert.equal(backups.length, 1)
  assert.equal(readFileSync(join(filePath, '..', backups[0]), 'utf8'), '{not json')
  store.handle('create', { content: 'fresh start' })
  assert.ok(existsSync(filePath))
})

test('malformed records are normalized instead of crashing the store', () => {
  const filePath = tempFile()
  writeFileSync(filePath, JSON.stringify({
    notes: [
      null,
      { id: 'ok', content: 42, color: 'purple', pinned: 'yes', reminderAt: 'later', pin: '12' },
      { id: '', content: 'no id' },
    ],
    savedPos: 'bad',
  }))
  const store = createStore({ filePath, now: () => 42 })
  const list = store.handle('list').notes
  assert.equal(list.length, 1)
  assert.equal(list[0].content, '')
  assert.equal(list[0].color, 'blue')
  assert.equal(list[0].pinned, false)
  assert.equal(list[0].reminderAt, null)
  assert.equal(list[0].locked, false)
  assert.equal(store.handle('getSavedPos').pos, null)
})
