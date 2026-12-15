window.__ModuleLoader__.load({ id: "dsh-sticky-notes", factory: (require) => {
  var module = { exports: {} }; var exports = module.exports;
  const { createElement: h, Fragment, useCallback, useEffect, useRef, useState } = require("react");

  const inject = ['slots', 'locale'];
  const NS = 'sticky-notes';
  // Browser-relative route: resolves under any deployment prefix and relies on the
  // Host's authenticated connection Fetch route.
  const API_ROUTE = 'api/sticky-notes';
  const COLORS = ['red', 'blue', 'yellow'];
  const COLOR_DOT = { red: '#ef4444', blue: '#3b82f6', yellow: '#eab308' };
  const WAREHOUSE_KEY = 'paopaocat_warehouse_pwd';
  const ERROR_CODES = ['BAD_REQUEST', 'INVALID_JSON', 'NOT_FOUND', 'PIN_REQUIRED', 'BAD_PIN', 'TOO_LARGE', 'STORAGE', 'INTERNAL', 'NETWORK', 'UNKNOWN'];

  const ZH = {
    'app.title': '📝 泡泡猫的即时便签',
    'settings.label': '📝 泡泡猫的即时便签',
    'color.red': '紧急',
    'color.blue': '普通',
    'color.yellow': '重要',
    'color.short.red': '急',
    'color.short.blue': '常',
    'color.short.yellow': '重',
    'composer.placeholder': '记录一下…',
    'composer.add': '添加',
    'board.loading': '加载中…',
    'board.empty': '还没有便签，写一条吧～',
    'card.lockedHint': '点击输入密码查看',
    'card.reminder': '⏰ {time}',
    'card.reminderFired': '⏰ 已提醒',
    'action.pin': '置顶',
    'action.unpin': '取消置顶',
    'action.edit': '编辑',
    'action.delete': '删除',
    'action.confirmDelete': '确认删除',
    'action.save': '保存',
    'action.cancel': '取消',
    'action.close': '关闭',
    'action.ok': '确定',
    'edit.setPin': '设置密码',
    'edit.changePin': '修改密码',
    'edit.removePin': '移除密码',
    'edit.clearReminder': '清除',
    'edit.reminder': '提醒时间',
    'reminderDialog.title': '⏰ 设置提醒时间',
    'reminderDialog.invalid': '请选择晚于当前时间的时间',
    'pin.setTitle': '🔒 设置三位数字密码',
    'pin.changeTitle': '🔒 修改三位数字密码',
    'pin.confirmTitle': '🔒 再次输入密码',
    'pin.unlockTitle': '🔒 输入三位密码',
    'pin.invalid': '请输入三位数字',
    'pin.mismatch': '两次输入不一致',
    'pin.wrong': '密码错误',
    'pin.next': '下一步',
    'reminder.title': '便签提醒',
    'reminder.lockedContent': '一条加密便签的提醒到点了，打开便签解锁查看',
    'reminder.dismiss': '知道了',
    'reminder.at': '提醒时间：{time}',
    'toast.reminderSet': '⏰ 已设置提醒：{time}',
    'toast.pinSet': '🔒 密码设置成功',
    'toast.pinRemoved': '🔓 已移除密码',
    'warehouse.title': '🏪 便签库房',
    'warehouse.createTitle': '🔒 设置库房密码',
    'warehouse.loginTitle': '🔒 输入库房密码',
    'warehouse.warning': '请务必记好密码，之后每次进入便签库房都需要输入。',
    'warehouse.setPlaceholder': '设置三位密码',
    'warehouse.confirmPlaceholder': '确认密码',
    'warehouse.inputPlaceholder': '输入密码',
    'warehouse.needPin': '请输入密码',
    'warehouse.wrong': '密码错误',
    'error.BAD_REQUEST': '请求无效',
    'error.INVALID_JSON': '请求格式错误',
    'error.NOT_FOUND': '便签不存在，可能已被删除',
    'error.PIN_REQUIRED': '这条便签已加密，请先解锁',
    'error.BAD_PIN': '密码错误',
    'error.TOO_LARGE': '内容过大',
    'error.STORAGE': '保存失败，请稍后重试',
    'error.INTERNAL': '服务器出错，请查看 DSH 日志',
    'error.NETWORK': '无法连接到 DSH，请检查网络或刷新页面',
    'error.UNKNOWN': '操作失败，请重试',
  };

  const EN = {
    'app.title': '📝 Sticky notes',
    'settings.label': '📝 Sticky notes',
    'color.red': 'Urgent',
    'color.blue': 'Normal',
    'color.yellow': 'Important',
    'color.short.red': 'U',
    'color.short.blue': 'N',
    'color.short.yellow': 'I',
    'composer.placeholder': 'Write a note…',
    'composer.add': 'Add',
    'board.loading': 'Loading…',
    'board.empty': 'No notes yet — write one.',
    'card.lockedHint': 'Click to unlock',
    'card.reminder': '⏰ {time}',
    'card.reminderFired': '⏰ reminded',
    'action.pin': 'Pin to top',
    'action.unpin': 'Unpin',
    'action.edit': 'Edit',
    'action.delete': 'Delete',
    'action.confirmDelete': 'Confirm delete',
    'action.save': 'Save',
    'action.cancel': 'Cancel',
    'action.close': 'Close',
    'action.ok': 'OK',
    'edit.setPin': 'Set PIN',
    'edit.changePin': 'Change PIN',
    'edit.removePin': 'Remove PIN',
    'edit.clearReminder': 'Clear',
    'edit.reminder': 'Reminder time',
    'reminderDialog.title': '⏰ Set a reminder',
    'reminderDialog.invalid': 'Choose a time in the future',
    'pin.setTitle': '🔒 Set a 3-digit PIN',
    'pin.changeTitle': '🔒 Change the 3-digit PIN',
    'pin.confirmTitle': '🔒 Re-enter the PIN',
    'pin.unlockTitle': '🔒 Enter the 3-digit PIN',
    'pin.invalid': 'Enter 3 digits',
    'pin.mismatch': 'The PINs do not match',
    'pin.wrong': 'Wrong PIN',
    'pin.next': 'Next',
    'reminder.title': 'Sticky note reminder',
    'reminder.lockedContent': 'An encrypted note has a reminder. Open the notes to unlock it.',
    'reminder.dismiss': 'Got it',
    'reminder.at': 'Reminder time: {time}',
    'toast.reminderSet': '⏰ Reminder set for {time}',
    'toast.pinSet': '🔒 PIN saved',
    'toast.pinRemoved': '🔓 PIN removed',
    'warehouse.title': '🏪 Notes warehouse',
    'warehouse.createTitle': '🔒 Set a warehouse PIN',
    'warehouse.loginTitle': '🔒 Enter the warehouse PIN',
    'warehouse.warning': 'Remember this PIN — you will need it each time you open the notes warehouse.',
    'warehouse.setPlaceholder': 'Set a 3-digit PIN',
    'warehouse.confirmPlaceholder': 'Confirm PIN',
    'warehouse.inputPlaceholder': 'Enter PIN',
    'warehouse.needPin': 'Enter the PIN',
    'warehouse.wrong': 'Wrong PIN',
    'error.BAD_REQUEST': 'Invalid request',
    'error.INVALID_JSON': 'Malformed request',
    'error.NOT_FOUND': 'This note no longer exists',
    'error.PIN_REQUIRED': 'This note is locked — unlock it first',
    'error.BAD_PIN': 'Wrong PIN',
    'error.TOO_LARGE': 'Content is too large',
    'error.STORAGE': 'Could not save. Try again later.',
    'error.INTERNAL': 'Server error — check the DSH logs',
    'error.NETWORK': 'Cannot reach DSH — check the connection and reload',
    'error.UNKNOWN': 'The action failed. Try again.',
  };

  const CSS = [
    '.sn-btn{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;padding:0;flex:none;background:none;border:none;border-radius:6px;cursor:pointer;font-size:18px;color:var(--dsw-alias-label-secondary,#94a3b8);transition:background .15s}',
    '.sn-btn:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.15))}',
    '.sn-layer{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:12px;background:var(--dsw-alias-bg-mask-2,rgba(0,0,0,.4))}',
    '.sn-layer-free{display:block;padding:0;background:transparent;pointer-events:none}',
    '.sn-layer-free .sn-panel{position:absolute;pointer-events:auto}',
    '.sn-panel{display:flex;flex-direction:column;width:380px;max-width:calc(100vw - 24px);max-height:82vh;background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#1f1f1f);border:1px solid var(--dsw-alias-border-l3,rgba(0,0,0,.12));border-radius:16px;box-shadow:0 8px 40px var(--dsw-alias-bg-mask-3,rgba(0,0,0,.35));overflow:hidden;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}',
    '.sn-header{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 14px 12px 18px;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(0,0,0,.1));cursor:move;user-select:none;touch-action:none}',
    '.sn-title{margin:0;font-size:16px;font-weight:600}',
    '.sn-close{background:none;border:none;color:var(--dsw-alias-label-tertiary,#888);font-size:16px;line-height:1;cursor:pointer;border-radius:6px;padding:4px 8px}',
    '.sn-close:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.15))}',
    '.sn-close-sm{padding:0 4px;font-size:12px;line-height:1.4}',
    '.sn-board{display:flex;flex-direction:column;min-height:0;flex:1}',
    '.sn-composer{padding:10px 14px;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(0,0,0,.1));background:var(--dsw-alias-bg-layer-2,#fafafa)}',
    '.sn-colors{display:flex;gap:8px;margin-bottom:8px}',
    '.sn-color{width:36px;height:36px;border-radius:50%;border:2px solid transparent;cursor:pointer;font-size:13px;font-weight:700;color:#fff;display:inline-flex;align-items:center;justify-content:center;padding:0;transition:transform .15s;box-shadow:0 0 0 1px var(--dsw-alias-border-l2,rgba(0,0,0,.1))}',
    '.sn-color.active{border-color:var(--dsw-alias-label-primary,#1f1f1f);transform:scale(1.08)}',
    '.sn-row{display:flex;gap:8px}',
    '.sn-input{flex:1;min-width:0;padding:7px 10px;border:1px solid var(--dsw-alias-border-l3,rgba(0,0,0,.14));border-radius:8px;font-size:13px;background:var(--dsw-alias-bg-base,#fff);color:var(--dsw-alias-label-primary,#1f1f1f);outline:none;font-family:inherit}',
    '.sn-input:focus{border-color:var(--dsw-alias-border-selected,#888)}',
    '.sn-btn-primary{padding:7px 14px;background:var(--dsw-alias-button-primary-fill,#1f1f1f);color:var(--dsw-alias-label-primary-foreground,#fff);border:none;border-radius:8px;cursor:pointer;font-size:13px;font-weight:600;font-family:inherit}',
    '.sn-btn-primary:hover{background:var(--dsw-alias-button-primary-hover,#444)}',
    '.sn-btn-primary:disabled{opacity:.5;cursor:default}',
    '.sn-btn-secondary{padding:7px 14px;background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.15));color:var(--dsw-alias-label-primary,#1f1f1f);border:none;border-radius:8px;cursor:pointer;font-size:13px;font-family:inherit}',
    '.sn-btn-secondary:hover{background:var(--dsw-alias-interactive-bg-active,rgba(128,128,128,.22))}',
    '.sn-btn-secondary:disabled{opacity:.5;cursor:default}',
    '.sn-btn-sm{padding:5px 10px;font-size:12px}',
    '.sn-btn-lg{padding:9px 22px;font-size:14px}',
    '.sn-danger-text{color:var(--dsw-alias-state-error-primary,#c00)}',
    '.sn-link{background:none;border:none;padding:0;font-size:11px;color:var(--dsw-alias-link,#3b82f6);cursor:pointer}',
    '.sn-error{display:flex;align-items:center;gap:8px;padding:8px 14px;background:var(--dsw-alias-interactive-bg-hover-danger,rgba(200,30,30,.08));color:var(--dsw-alias-state-error-primary,#c00);font-size:12px}',
    '.sn-error-grow{flex:1;word-break:break-word}',
    '.sn-toast{padding:8px 14px;background:var(--dsw-alias-toast-bg,#1f1f1f);color:var(--dsw-alias-toast-label,#fff);font-size:12px;animation:sn-fade-in .25s ease-out}',
    '.sn-list{flex:1;overflow:auto;padding:10px 14px;display:flex;flex-direction:column;gap:8px;min-height:40px}',
    '.sn-empty{margin:24px 0;text-align:center;color:var(--dsw-alias-label-tertiary,#888);font-size:13px}',
    '.sn-card{background:var(--dsw-alias-bg-layer-2,#fafafa);border:1px solid var(--dsw-alias-border-l2,rgba(0,0,0,.1));border-left:3px solid var(--dsw-alias-border-l3,rgba(0,0,0,.2));border-radius:10px;padding:10px}',
    '.sn-card-red{border-left-color:#ef4444}',
    '.sn-card-blue{border-left-color:#3b82f6}',
    '.sn-card-yellow{border-left-color:#eab308}',
    '.sn-content{white-space:pre-wrap;word-break:break-word;font-size:13px;line-height:1.5;color:var(--dsw-alias-label-primary,#1f1f1f)}',
    '.sn-meta{display:flex;align-items:center;gap:6px;margin-top:6px;flex-wrap:wrap}',
    '.sn-spacer{flex:1}',
    '.sn-small{font-size:10px}',
    '.sn-muted{color:var(--dsw-alias-label-tertiary,#888)}',
    '.sn-icon{background:none;border:none;cursor:pointer;font-size:14px;line-height:1;padding:2px 3px;border-radius:4px;color:inherit}',
    '.sn-icon:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.15))}',
    '.sn-icon-text{background:none;border:none;cursor:pointer;font-size:11px;color:var(--dsw-alias-state-error-primary,#c00);padding:2px 4px;border-radius:4px;white-space:nowrap}',
    '.sn-icon-text:hover{background:var(--dsw-alias-interactive-bg-hover-danger,rgba(200,30,30,.08))}',
    '.sn-locked{display:flex;flex-direction:column;align-items:flex-start;gap:4px;width:100%;border:none;background:none;cursor:pointer;padding:6px 0;text-align:left;color:inherit;font-family:inherit}',
    '.sn-locked-dots{font-size:18px;letter-spacing:4px;color:var(--dsw-alias-label-secondary,#555)}',
    '.sn-reminder-tag{font-size:10px;color:var(--dsw-alias-state-warn-label,#b45309)}',
    '.sn-reminder-tag.sn-done{color:var(--dsw-alias-label-tertiary,#888)}',
    '.sn-textarea{width:100%;min-height:60px;padding:7px;border:1px solid var(--dsw-alias-border-l3,rgba(0,0,0,.14));border-radius:6px;font-size:13px;resize:vertical;outline:none;background:var(--dsw-alias-bg-base,#fff);color:var(--dsw-alias-label-primary,#1f1f1f);font-family:inherit}',
    '.sn-edit-row{display:flex;align-items:center;gap:6px;margin-top:6px}',
    '.sn-datetime{flex:1;min-width:0;padding:4px 6px;border:1px solid var(--dsw-alias-border-l3,rgba(0,0,0,.14));border-radius:6px;font-size:11px;background:var(--dsw-alias-bg-base,#fff);color:var(--dsw-alias-label-primary,#1f1f1f);color-scheme:light dark;font-family:inherit}',
    '.sn-datetime-full{width:100%;padding:9px 10px;font-size:14px;box-sizing:border-box}',
    '.sn-edit-actions{display:flex;align-items:center;gap:6px;margin-top:8px;flex-wrap:wrap}',
    '.sn-dialog-layer{position:fixed;inset:0;z-index:1001;display:flex;align-items:center;justify-content:center;padding:12px;background:var(--dsw-alias-bg-mask-3,rgba(0,0,0,.45))}',
    '.sn-dialog{width:320px;max-width:100%;max-height:90vh;overflow:auto;background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#1f1f1f);border:1px solid var(--dsw-alias-border-l3,rgba(0,0,0,.12));border-radius:16px;box-shadow:0 8px 40px var(--dsw-alias-bg-mask-3,rgba(0,0,0,.4));font-family:system-ui,-apple-system,"Segoe UI",sans-serif}',
    '.sn-dialog-head{padding:14px 18px;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(0,0,0,.1))}',
    '.sn-dialog-title{margin:0;font-size:15px;font-weight:600}',
    '.sn-dialog-body{padding:14px 18px}',
    '.sn-preview{margin:0 0 12px;font-size:13px;color:var(--dsw-alias-label-secondary,#555);word-break:break-word}',
    '.sn-error-text{margin:8px 0 0;font-size:12px;color:var(--dsw-alias-state-error-primary,#c00)}',
    '.sn-dialog-actions{display:flex;gap:10px;margin-top:14px}',
    '.sn-dialog-actions>button{flex:1}',
    '.sn-pin-input{width:100%;padding:12px;border:1px solid var(--dsw-alias-border-l3,rgba(0,0,0,.14));border-radius:8px;font-size:24px;text-align:center;letter-spacing:8px;background:var(--dsw-alias-bg-base,#fff);color:var(--dsw-alias-label-primary,#1f1f1f);box-sizing:border-box;outline:none;font-family:inherit}',
    '.sn-pin-input:focus{border-color:var(--dsw-alias-border-selected,#888)}',
    '.sn-pin-input::placeholder{font-size:12px;letter-spacing:0;color:var(--dsw-alias-label-tertiary,#888)}',
    '.sn-warn-box{margin-bottom:10px;padding:8px 12px;border-radius:6px;background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.1));border:1px solid var(--dsw-alias-border-l2,rgba(0,0,0,.1));font-size:11px;line-height:1.5}',
    '.sn-bell-layer{position:fixed;inset:0;z-index:3000;display:flex;align-items:center;justify-content:center;padding:16px;background:var(--dsw-alias-bg-mask-3,rgba(0,0,0,.55))}',
    '.sn-bell-card{width:340px;max-width:100%;background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#1f1f1f);border:1px solid var(--dsw-alias-border-l3,rgba(0,0,0,.12));border-radius:18px;padding:26px 22px;text-align:center;box-shadow:0 12px 50px var(--dsw-alias-bg-mask-3,rgba(0,0,0,.4));font-family:system-ui,-apple-system,"Segoe UI",sans-serif}',
    '.sn-bell-icon{font-size:60px;display:inline-block;animation:sn-bell-shake .6s ease-in-out infinite}',
    '.sn-bell-title{font-size:18px;font-weight:600;color:var(--dsw-alias-state-warn-label,#b45309);margin-top:6px}',
    '.sn-bell-content{font-size:15px;line-height:1.5;margin-top:12px;word-break:break-word;white-space:pre-wrap}',
    '.sn-bell-card .sn-btn-primary{margin-top:18px;min-width:120px}',
    '.sn-settings{padding:16px;color:var(--dsw-alias-label-primary,#1f1f1f);display:flex;flex-direction:column;gap:12px}',
    '.sn-settings .sn-list{max-height:60vh;padding:0;gap:8px}',
    '.sn-settings .sn-error{border-radius:8px}',
    '.sn-settings-title{margin:0}',
    '@keyframes sn-bell-shake{0%{transform:rotate(0)}10%{transform:rotate(14deg)}20%{transform:rotate(-12deg)}30%{transform:rotate(10deg)}40%{transform:rotate(-8deg)}50%{transform:rotate(6deg)}60%{transform:rotate(-4deg)}70%{transform:rotate(2deg)}80%{transform:rotate(-1deg)}100%{transform:rotate(0)}}',
    '@keyframes sn-fade-in{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)}}',
  ].join('\n');

  // ---------- helpers ----------

  async function api(endpoint, payload) {
    let response
    try {
      response = await fetch(API_ROUTE, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ endpoint, payload }),
      })
    } catch (err) {
      const error = new Error(err && err.message ? err.message : 'network error')
      error.code = 'NETWORK'
      throw error
    }
    let data = null
    try { data = await response.json() } catch (e) { data = null }
    if (!response.ok || !data || data.error) {
      const error = new Error((data && data.error) || ('HTTP ' + response.status))
      error.code = (data && data.code) || 'UNKNOWN'
      throw error
    }
    return data
  }

  function describeError(t, err) {
    const code = err && ERROR_CODES.indexOf(err.code) >= 0 ? err.code : 'UNKNOWN'
    return t('error.' + code)
  }

  function pad2(n) { return n < 10 ? '0' + n : String(n) }

  /** Format a timestamp for a datetime-local input in the browser's local time. */
  function toLocalInput(ts) {
    const d = new Date(ts)
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + 'T' + pad2(d.getHours()) + ':' + pad2(d.getMinutes())
  }

  /** Parse a datetime-local value in local time; null when invalid. */
  function fromLocalInput(value) {
    if (!value) return null
    const ts = new Date(value).getTime()
    return Number.isFinite(ts) ? ts : null
  }

  function formatDateTime(ts) {
    try {
      const lang = (typeof document !== 'undefined' && document.documentElement.lang) || undefined
      return new Date(ts).toLocaleString(lang, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    } catch (e) {
      return new Date(ts).toLocaleString()
    }
  }

  function createFlagController(initial) {
    let value = !!initial
    const listeners = new Set()
    return {
      get() { return value },
      set(next) {
        const v = !!next
        if (v === value) return
        value = v
        for (const fn of Array.from(listeners)) { try { fn() } catch (e) { console.error(e) } }
      },
      subscribe(fn) {
        listeners.add(fn)
        return () => { listeners.delete(fn) }
      },
    }
  }

  function useFlag(controller) {
    const [value, setValue] = useState(() => controller.get())
    useEffect(() => {
      setValue(controller.get())
      return controller.subscribe(() => setValue(controller.get()))
    }, [controller])
    return value
  }

  function clampPos(pos, rect) {
    if (!pos || !Number.isFinite(pos.x) || !Number.isFinite(pos.y)) return null
    const vw = window.innerWidth || 1024
    const vh = window.innerHeight || 768
    const width = rect ? rect.width : Math.min(380, vw - 24)
    const x = Math.max(0, Math.min(pos.x, Math.max(0, vw - width)))
    const y = Math.max(0, Math.min(pos.y, Math.max(0, vh - 48)))
    return { x: Math.round(x), y: Math.round(y) }
  }

  // ---------- data hook ----------

  function useNotesStore() {
    const [notes, setNotes] = useState([])
    const [loaded, setLoaded] = useState(false)
    const [error, setError] = useState(null)
    const [unlockedVersion, setUnlockedVersion] = useState(0)
    const unlockedRef = useRef(new Map())
    const aliveRef = useRef(true)

    const bumpUnlocked = useCallback(() => setUnlockedVersion(v => v + 1), [])

    const applyList = useCallback((list) => {
      const unlocked = unlockedRef.current
      const ids = new Set(list.map(n => n.id))
      let changed = false
      for (const id of Array.from(unlocked.keys())) {
        if (!ids.has(id)) { unlocked.delete(id); changed = true }
      }
      for (const n of list) {
        const u = unlocked.get(n.id)
        if (u && (!n.locked || u.pinSetAt !== n.pinSetAt)) { unlocked.delete(n.id); changed = true }
      }
      if (changed) bumpUnlocked()
      setNotes(list.map(n => {
        const u = unlocked.get(n.id)
        if (!u) return n
        return { ...n, content: n.content || u.content }
      }))
    }, [bumpUnlocked])

    const refresh = useCallback(async (silent) => {
      try {
        const data = await api('list')
        if (!aliveRef.current) return
        applyList(Array.isArray(data.notes) ? data.notes : [])
        setLoaded(true)
        if (!silent) setError(null)
      } catch (err) {
        if (aliveRef.current && !silent) setError(err)
      }
    }, [applyList])

    useEffect(() => {
      aliveRef.current = true
      refresh(false)
      const timer = setInterval(() => {
        if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return
        refresh(true)
      }, 5000)
      return () => { aliveRef.current = false; clearInterval(timer) }
    }, [refresh])

    const receive = useCallback((incoming) => {
      if (!incoming || !incoming.id) return
      const unlocked = unlockedRef.current
      let changed = false
      let merged = incoming
      if (incoming.locked) {
        const u = unlocked.get(incoming.id)
        if (u) {
          if (u.pinSetAt !== incoming.pinSetAt) { unlocked.delete(incoming.id); changed = true }
          else merged = { ...incoming, content: incoming.content || u.content }
        }
      } else if (unlocked.delete(incoming.id)) {
        changed = true
      }
      if (changed) bumpUnlocked()
      setNotes(prev => {
        const exists = prev.some(n => n.id === merged.id)
        return exists ? prev.map(n => (n.id === merged.id ? merged : n)) : [merged, ...prev]
      })
    }, [bumpUnlocked])

    async function createNote(content, color) {
      const data = await api('create', { content, color })
      receive(data.note)
      return data.note
    }

    async function updateNote(id, patch) {
      const u = unlockedRef.current.get(id)
      const payload = Object.assign({ id }, patch)
      if (u) payload.pin = u.pin
      const data = await api('update', payload)
      receive(data.note)
      return data.note
    }

    async function togglePin(id) {
      const data = await api('togglePin', { id })
      receive(data.note)
    }

    async function removeNote(id) {
      const u = unlockedRef.current.get(id)
      const payload = { id }
      if (u) payload.pin = u.pin
      await api('delete', payload)
      if (unlockedRef.current.delete(id)) bumpUnlocked()
      setNotes(prev => prev.filter(n => n.id !== id))
    }

    async function unlockNote(id, pin) {
      const data = await api('unlock', { id, pin })
      const note = data.note
      unlockedRef.current.set(id, { content: note.content, pin, pinSetAt: note.pinSetAt })
      bumpUnlocked()
      setNotes(prev => prev.map(n => (n.id === id ? Object.assign({}, n, note, { content: note.content }) : n)))
      return note
    }

    async function setPinNote(id, nextPin) {
      const u = unlockedRef.current.get(id)
      const current = notes.find(n => n.id === id)
      const content = u ? u.content : (current ? current.content : '')
      const payload = { id, pin: nextPin }
      if (u) payload.currentPin = u.pin
      const data = await api('setPin', payload)
      const note = data.note
      if (nextPin === null) {
        unlockedRef.current.delete(id)
        bumpUnlocked()
        setNotes(prev => prev.map(n => (n.id === id ? Object.assign({}, n, note) : n)))
      } else {
        unlockedRef.current.set(id, { content, pin: nextPin, pinSetAt: note.pinSetAt })
        bumpUnlocked()
        setNotes(prev => prev.map(n => (n.id === id ? Object.assign({}, n, note, { content }) : n)))
      }
      return note
    }

    return {
      notes,
      loaded,
      error,
      unlocked: unlockedRef.current,
      unlockedVersion,
      clearError: () => setError(null),
      refresh: () => refresh(false),
      createNote,
      updateNote,
      togglePin,
      removeNote,
      unlockNote,
      setPinNote,
    }
  }

  // ---------- dialogs ----------

  function PinDialog({ t, mode, onSubmit, onDone, onCancel }) {
    const unlocking = mode === 'unlock'
    const [pin, setPin] = useState('')
    const [first, setFirst] = useState(null)
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)
    const inputRef = useRef(null)
    const mountedRef = useRef(true)

    useEffect(() => () => { mountedRef.current = false }, [])
    useEffect(() => { if (inputRef.current) inputRef.current.focus() }, [first])
    useEffect(() => {
      function onKey(e) { if (e.key === 'Escape' && !busy) onCancel() }
      window.addEventListener('keydown', onKey)
      return () => window.removeEventListener('keydown', onKey)
    }, [busy, onCancel])

    async function submit() {
      if (busy) return
      if (!/^\d{3}$/.test(pin)) { setError(t('pin.invalid')); return }
      if (!unlocking && first === null) { setFirst(pin); setPin(''); setError(''); return }
      if (!unlocking && pin !== first) { setError(t('pin.mismatch')); setPin(''); return }
      const value = unlocking ? pin : first
      setBusy(true)
      setError('')
      try {
        await onSubmit(value)
        if (mountedRef.current) onDone()
      } catch (err) {
        if (!mountedRef.current) return
        if (err && (err.code === 'BAD_PIN' || err.code === 'PIN_REQUIRED')) {
          setError(t('pin.wrong'))
          setPin('')
          if (!unlocking) setFirst(null)
        } else {
          setError(describeError(t, err))
        }
        setBusy(false)
      }
    }

    const title = unlocking
      ? t('pin.unlockTitle')
      : first === null
        ? (mode === 'change' ? t('pin.changeTitle') : t('pin.setTitle'))
        : t('pin.confirmTitle')

    return h('div', {
      className: 'sn-dialog-layer',
      onClick: e => { if (e.target === e.currentTarget && !busy) onCancel() },
    },
      h('div', { className: 'sn-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
        h('div', { className: 'sn-dialog-head' }, h('h3', { className: 'sn-dialog-title' }, title)),
        h('div', { className: 'sn-dialog-body' },
          h('input', {
            ref: inputRef,
            type: 'password',
            inputMode: 'numeric',
            autoComplete: 'off',
            maxLength: 3,
            className: 'sn-pin-input',
            value: pin,
            onChange: e => { setPin(e.target.value.replace(/[^0-9]/g, '').slice(0, 3)); setError('') },
            onKeyDown: e => { if (e.key === 'Enter') submit() },
            placeholder: '•••',
            'aria-label': title,
          }),
          error ? h('p', { className: 'sn-error-text', role: 'alert' }, error) : null,
          h('div', { className: 'sn-dialog-actions' },
            h('button', { type: 'button', className: 'sn-btn-primary', onClick: submit, disabled: busy }, !unlocking && first === null ? t('pin.next') : t('action.ok')),
            h('button', { type: 'button', className: 'sn-btn-secondary', onClick: onCancel, disabled: busy }, t('action.cancel'))
          )
        )
      )
    )
  }

  function ReminderDialog({ t, note, onSubmit, onDone, onCancel }) {
    const [value, setValue] = useState(() => toLocalInput(Date.now() + 5 * 60000))
    const [min] = useState(() => toLocalInput(Date.now() + 60000))
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)
    const mountedRef = useRef(true)

    useEffect(() => () => { mountedRef.current = false }, [])
    useEffect(() => {
      function onKey(e) { if (e.key === 'Escape' && !busy) onCancel() }
      window.addEventListener('keydown', onKey)
      return () => window.removeEventListener('keydown', onKey)
    }, [busy, onCancel])

    async function submit() {
      if (busy) return
      const ts = fromLocalInput(value)
      if (ts === null || ts <= Date.now()) { setError(t('reminderDialog.invalid')); return }
      setBusy(true)
      setError('')
      try {
        await onSubmit(ts)
        if (mountedRef.current) onDone(ts)
      } catch (err) {
        if (!mountedRef.current) return
        setError(describeError(t, err))
        setBusy(false)
      }
    }

    const preview = note && note.content ? (note.content.length > 30 ? note.content.slice(0, 30) + '…' : note.content) : ''
    return h('div', {
      className: 'sn-dialog-layer',
      onClick: e => { if (e.target === e.currentTarget && !busy) onCancel() },
    },
      h('div', { className: 'sn-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('reminderDialog.title') },
        h('div', { className: 'sn-dialog-head' }, h('h3', { className: 'sn-dialog-title' }, t('reminderDialog.title'))),
        h('div', { className: 'sn-dialog-body' },
          preview ? h('p', { className: 'sn-preview' }, preview) : null,
          h('input', {
            type: 'datetime-local',
            className: 'sn-input sn-datetime-full',
            value,
            min,
            onChange: e => { setValue(e.target.value); setError('') },
            'aria-label': t('edit.reminder'),
          }),
          error ? h('p', { className: 'sn-error-text', role: 'alert' }, error) : null,
          h('div', { className: 'sn-dialog-actions' },
            h('button', { type: 'button', className: 'sn-btn-primary', onClick: submit, disabled: busy }, t('action.ok')),
            h('button', { type: 'button', className: 'sn-btn-secondary', onClick: onCancel, disabled: busy }, t('action.cancel'))
          )
        )
      )
    )
  }

  // ---------- cards & board ----------

  function NoteCard(props) {
    const { t, note, unlocked, editing, saving, onEditStart, onEditChange, onEditSave, onEditCancel, onDelete, onTogglePin, onUnlock, onSetPin, onRemovePin } = props
    const [confirming, setConfirming] = useState(false)
    const confirmTimer = useRef(null)

    useEffect(() => () => clearTimeout(confirmTimer.current), [])

    const locked = note.locked && !unlocked
    const colorClass = 'sn-card sn-card-' + (COLORS.indexOf(note.color) >= 0 ? note.color : 'blue')

    function requestDelete() {
      if (confirming) {
        clearTimeout(confirmTimer.current)
        setConfirming(false)
        onDelete()
        return
      }
      setConfirming(true)
      confirmTimer.current = setTimeout(() => setConfirming(false), 3000)
    }

    if (editing) {
      return h('div', { className: colorClass },
        h('textarea', {
          className: 'sn-textarea',
          value: editing.content,
          onChange: e => onEditChange('content', e.target.value),
          'aria-label': t('action.edit'),
        }),
        h('div', { className: 'sn-edit-row' },
          h('span', { className: 'sn-small sn-muted', 'aria-hidden': 'true' }, '⏰'),
          h('input', {
            type: 'datetime-local',
            className: 'sn-datetime',
            value: editing.reminder,
            onChange: e => onEditChange('reminder', e.target.value),
            'aria-label': t('edit.reminder'),
          }),
          editing.reminder ? h('button', { type: 'button', className: 'sn-link', onClick: () => onEditChange('reminder', '') }, t('edit.clearReminder')) : null
        ),
        h('div', { className: 'sn-edit-actions' },
          h('button', { type: 'button', className: 'sn-btn-primary sn-btn-sm', onClick: onEditSave, disabled: saving }, t('action.save')),
          h('button', { type: 'button', className: 'sn-btn-secondary sn-btn-sm', onClick: onEditCancel, disabled: saving }, t('action.cancel')),
          h('span', { className: 'sn-spacer' }),
          h('button', { type: 'button', className: 'sn-btn-secondary sn-btn-sm', onClick: onSetPin }, note.locked ? t('edit.changePin') : t('edit.setPin')),
          note.locked ? h('button', { type: 'button', className: 'sn-btn-secondary sn-btn-sm sn-danger-text', onClick: onRemovePin }, t('edit.removePin')) : null
        )
      )
    }

    return h('div', { className: colorClass },
      locked
        ? h('button', { type: 'button', className: 'sn-locked', onClick: onUnlock },
            h('span', { className: 'sn-locked-dots', 'aria-hidden': 'true' }, '•••••'),
            h('span', { className: 'sn-small sn-muted' }, t('card.lockedHint')))
        : h('div', { className: 'sn-content' }, note.content),
      h('div', { className: 'sn-meta' },
        h('span', { className: 'sn-small sn-muted' }, formatDateTime(note.updatedAt)),
        note.reminderAt
          ? h('span', { className: 'sn-reminder-tag' + (note.reminderFired ? ' sn-done' : '') },
              note.reminderFired ? t('card.reminderFired') : t('card.reminder', { time: formatDateTime(note.reminderAt) }))
          : null,
        h('span', { className: 'sn-spacer' }),
        locked ? null : h(Fragment, null,
          h('button', {
            type: 'button', className: 'sn-icon',
            title: note.pinned ? t('action.unpin') : t('action.pin'),
            'aria-label': note.pinned ? t('action.unpin') : t('action.pin'),
            'aria-pressed': note.pinned,
            style: { opacity: note.pinned ? 1 : 0.45 },
            onClick: onTogglePin,
          }, '📌'),
          h('button', { type: 'button', className: 'sn-icon', title: t('action.edit'), 'aria-label': t('action.edit'), onClick: onEditStart }, '✏️'),
          confirming
            ? h('button', { type: 'button', className: 'sn-icon-text', onClick: requestDelete }, t('action.confirmDelete'))
            : h('button', { type: 'button', className: 'sn-icon', title: t('action.delete'), 'aria-label': t('action.delete'), onClick: requestDelete }, '🗑')
        )
      )
    )
  }

  function NotesBoard({ t, allowCreate }) {
    const store = useNotesStore()
    const [newContent, setNewContent] = useState('')
    const [newColor, setNewColor] = useState('blue')
    const [creating, setCreating] = useState(false)
    const [editing, setEditing] = useState(null)
    const [saving, setSaving] = useState(false)
    const [dialog, setDialog] = useState(null)
    const [opError, setOpError] = useState(null)
    const [toast, setToast] = useState(null)
    const toastTimer = useRef(null)
    const mountedRef = useRef(true)

    useEffect(() => () => {
      mountedRef.current = false
      clearTimeout(toastTimer.current)
    }, [])

    function showToast(text) {
      setToast(text)
      clearTimeout(toastTimer.current)
      toastTimer.current = setTimeout(() => { if (mountedRef.current) setToast(null) }, 3000)
    }

    function clearErrors() {
      setOpError(null)
      store.clearError()
    }

    async function handleCreate() {
      if (creating || !newContent.trim()) return
      setCreating(true)
      clearErrors()
      const content = newContent
      const color = newColor
      try {
        const note = await store.createNote(content, color)
        if (mountedRef.current) setNewContent('')
        if (note.color === 'red') setDialog({ type: 'reminder', id: note.id })
        else if (note.color === 'yellow') setDialog({ type: 'setPin', id: note.id })
      } catch (err) {
        setOpError(err)
      } finally {
        if (mountedRef.current) setCreating(false)
      }
    }

    function startEdit(note) {
      clearErrors()
      setEditing({ id: note.id, content: note.content, reminder: note.reminderAt ? toLocalInput(note.reminderAt) : '' })
    }

    async function saveEdit() {
      if (!editing || saving) return
      if (editing.reminder && fromLocalInput(editing.reminder) === null) {
        setOpError({ code: 'BAD_REQUEST' })
        return
      }
      setSaving(true)
      clearErrors()
      try {
        await store.updateNote(editing.id, {
          content: editing.content,
          reminderAt: editing.reminder ? fromLocalInput(editing.reminder) : null,
        })
        if (mountedRef.current) setEditing(null)
      } catch (err) {
        setOpError(err)
      } finally {
        if (mountedRef.current) setSaving(false)
      }
    }

    async function handleDelete(id) {
      clearErrors()
      try {
        await store.removeNote(id)
        if (editing && editing.id === id) setEditing(null)
        if (dialog && dialog.id === id) setDialog(null)
      } catch (err) {
        setOpError(err)
      }
    }

    async function handleTogglePin(id) {
      clearErrors()
      try { await store.togglePin(id) } catch (err) { setOpError(err) }
    }

    async function handleRemovePin(id) {
      clearErrors()
      try {
        await store.setPinNote(id, null)
        showToast(t('toast.pinRemoved'))
      } catch (err) {
        setOpError(err)
      }
    }

    const sorted = store.notes.slice().sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
      return b.updatedAt - a.updatedAt
    })
    const activeError = opError || store.error
    const dialogNote = dialog ? store.notes.find(n => n.id === dialog.id) || null : null

    return h('div', { className: 'sn-board' },
      allowCreate ? h('div', { className: 'sn-composer' },
        h('div', { className: 'sn-colors' }, COLORS.map(c =>
          h('button', {
            key: c,
            type: 'button',
            className: 'sn-color' + (newColor === c ? ' active' : ''),
            style: { background: COLOR_DOT[c] },
            onClick: () => setNewColor(c),
            title: t('color.' + c),
            'aria-label': t('color.' + c),
            'aria-pressed': newColor === c,
          }, t('color.short.' + c))
        )),
        h('div', { className: 'sn-row' },
          h('input', {
            className: 'sn-input',
            value: newContent,
            onChange: e => setNewContent(e.target.value),
            placeholder: t('composer.placeholder'),
            'aria-label': t('composer.placeholder'),
            onKeyDown: e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) handleCreate() },
          }),
          h('button', { type: 'button', className: 'sn-btn-primary', onClick: handleCreate, disabled: creating }, t('composer.add'))
        )
      ) : null,
      activeError ? h('div', { className: 'sn-error', role: 'alert' },
        h('span', { className: 'sn-error-grow' }, describeError(t, activeError)),
        h('button', { type: 'button', className: 'sn-close sn-close-sm', onClick: clearErrors, 'aria-label': t('action.close') }, '✕')
      ) : null,
      toast ? h('div', { className: 'sn-toast', role: 'status' }, toast) : null,
      h('div', { className: 'sn-list' },
        sorted.length === 0
          ? h('p', { className: 'sn-empty' }, store.loaded ? t('board.empty') : t('board.loading'))
          : sorted.map(n => h(NoteCard, {
              key: n.id,
              t,
              note: n,
              unlocked: !n.locked || store.unlocked.has(n.id),
              editing: editing && editing.id === n.id ? editing : null,
              saving,
              onEditStart: () => startEdit(n),
              onEditChange: (field, value) => setEditing(prev => (prev ? Object.assign({}, prev, { [field]: value }) : prev)),
              onEditSave: saveEdit,
              onEditCancel: () => setEditing(null),
              onDelete: () => handleDelete(n.id),
              onTogglePin: () => handleTogglePin(n.id),
              onUnlock: () => { clearErrors(); setDialog({ type: 'unlock', id: n.id }) },
              onSetPin: () => { clearErrors(); setDialog({ type: 'setPin', id: n.id }) },
              onRemovePin: () => handleRemovePin(n.id),
            }))
      ),
      dialogNote && dialog ? (
        dialog.type === 'unlock'
          ? h(PinDialog, {
              key: 'unlock-' + dialogNote.id,
              t,
              mode: 'unlock',
              onSubmit: pin => store.unlockNote(dialog.id, pin),
              onDone: () => setDialog(null),
              onCancel: () => setDialog(null),
            })
          : dialog.type === 'setPin'
            ? h(PinDialog, {
                key: 'pin-' + dialogNote.id + '-' + String(dialogNote.locked),
                t,
                mode: dialogNote.locked ? 'change' : 'set',
                onSubmit: pin => store.setPinNote(dialog.id, pin),
                onDone: () => { setDialog(null); showToast(t('toast.pinSet')) },
                onCancel: () => setDialog(null),
              })
            : dialog.type === 'reminder'
              ? h(ReminderDialog, {
                  key: 'reminder-' + dialogNote.id,
                  t,
                  note: dialogNote,
                  onSubmit: ts => store.updateNote(dialog.id, { reminderAt: ts }),
                  onDone: ts => { setDialog(null); showToast(t('toast.reminderSet', { time: formatDateTime(ts) })) },
                  onCancel: () => setDialog(null),
                })
              : null
      ) : null
    )
  }

  // ---------- panel ----------

  function NotesPanel({ t, onClose }) {
    const [pos, setPos] = useState(null)
    const posRef = useRef(null)
    const panelRef = useRef(null)
    const dragRef = useRef(null)

    useEffect(() => {
      let alive = true
      api('getSavedPos').then(data => {
        if (!alive) return
        const next = clampPos(data && data.pos, null)
        posRef.current = next
        setPos(next)
      }).catch(() => {})
      return () => { alive = false }
    }, [])

    useEffect(() => {
      function onResize() {
        if (!posRef.current) return
        const next = clampPos(posRef.current, panelRef.current ? panelRef.current.getBoundingClientRect() : null)
        posRef.current = next
        setPos(next)
      }
      window.addEventListener('resize', onResize)
      return () => window.removeEventListener('resize', onResize)
    }, [])

    useEffect(() => {
      function onMove(e) {
        const d = dragRef.current
        if (!d || e.pointerId !== d.pointerId) return
        const rect = panelRef.current ? panelRef.current.getBoundingClientRect() : null
        const width = rect ? rect.width : 380
        const next = {
          x: Math.round(Math.max(0, Math.min(e.clientX - d.offsetX, Math.max(0, window.innerWidth - width)))),
          y: Math.round(Math.max(0, Math.min(e.clientY - d.offsetY, Math.max(0, window.innerHeight - 48)))),
        }
        posRef.current = next
        setPos(next)
      }
      function onUp(e) {
        const d = dragRef.current
        if (!d || e.pointerId !== d.pointerId) return
        dragRef.current = null
        if (posRef.current) api('savePos', { pos: posRef.current }).catch(() => {})
      }
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
      window.addEventListener('pointercancel', onUp)
      return () => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
        window.removeEventListener('pointercancel', onUp)
      }
    }, [])

    function onHeaderPointerDown(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      if (e.target && e.target.closest && e.target.closest('button')) return
      const panel = panelRef.current
      if (!panel) return
      const rect = panel.getBoundingClientRect()
      dragRef.current = { pointerId: e.pointerId, offsetX: e.clientX - rect.left, offsetY: e.clientY - rect.top }
      e.preventDefault()
    }

    const hasPos = !!(pos && Number.isFinite(pos.x))
    return h('div', {
      className: 'sn-layer' + (hasPos ? ' sn-layer-free' : ''),
      onMouseDown: e => { if (!hasPos && e.target === e.currentTarget) onClose() },
    },
      h('div', {
        ref: panelRef,
        className: 'sn-panel',
        role: 'dialog',
        'aria-label': t('app.title'),
        style: hasPos ? { left: pos.x, top: pos.y } : undefined,
      },
        h('div', { className: 'sn-header', onPointerDown: onHeaderPointerDown },
          h('h2', { className: 'sn-title' }, t('app.title')),
          h('button', { type: 'button', className: 'sn-close', onClick: onClose, 'aria-label': t('action.close'), title: t('action.close') }, '✕')
        ),
        h(NotesBoard, { t, allowCreate: true })
      )
    )
  }

  // ---------- reminders ----------

  function ReminderBell({ t, reminder, onDismiss }) {
    useEffect(() => {
      let audio = null
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext
        if (!Ctx) return undefined
        audio = new Ctx()
        const osc = audio.createOscillator()
        const gain = audio.createGain()
        osc.connect(gain)
        gain.connect(audio.destination)
        osc.type = 'sine'
        osc.frequency.value = 880
        gain.gain.setValueAtTime(0.25, audio.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 1.2)
        osc.start()
        osc.stop(audio.currentTime + 1.2)
        if (audio.state === 'suspended') audio.resume().catch(() => {})
      } catch (e) {}
      return () => {
        try { if (audio) audio.close().catch(() => {}) } catch (e) {}
      }
    }, [])

    useEffect(() => {
      function onKey(e) { if (e.key === 'Escape' || e.key === 'Enter') onDismiss() }
      window.addEventListener('keydown', onKey)
      return () => window.removeEventListener('keydown', onKey)
    }, [onDismiss])

    return h('div', { className: 'sn-bell-layer', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': t('reminder.title') },
      h('div', { className: 'sn-bell-card' },
        h('div', { className: 'sn-bell-icon', 'aria-hidden': 'true' }, '🔔'),
        h('div', { className: 'sn-bell-title' }, t('reminder.title')),
        h('div', { className: 'sn-bell-content' }, reminder.locked ? t('reminder.lockedContent') : reminder.content),
        reminder.firedAt ? h('div', { className: 'sn-small sn-muted', style: { marginTop: 10 } }, t('reminder.at', { time: formatDateTime(reminder.firedAt) })) : null,
        h('button', { type: 'button', className: 'sn-btn-primary sn-btn-lg', onClick: onDismiss }, t('reminder.dismiss'))
      )
    )
  }

  function ReminderHost({ t }) {
    const [pending, setPending] = useState([])
    const [activeId, setActiveId] = useState(null)

    useEffect(() => {
      let alive = true
      async function poll() {
        try {
          const data = await api('getPendingReminders')
          if (!alive) return
          setPending(Array.isArray(data.reminders) ? data.reminders : [])
        } catch (e) {}
      }
      poll()
      const timer = setInterval(poll, 5000)
      return () => { alive = false; clearInterval(timer) }
    }, [])

    useEffect(() => {
      if (activeId && pending.some(r => r.id === activeId)) return
      setActiveId(pending.length ? pending[0].id : null)
    }, [pending, activeId])

    const active = pending.find(r => r.id === activeId) || null
    function dismiss(id) {
      setPending(prev => prev.filter(r => r.id !== id))
      setActiveId(null)
      api('acknowledgeReminder', { id }).catch(() => {})
    }
    if (!active) return null
    return h(ReminderBell, { key: active.id, t, reminder: active, onDismiss: () => dismiss(active.id) })
  }

  // ---------- settings / warehouse ----------

  function WarehousePasswordDialog({ t, mode, onUnlock, onCancel }) {
    const creating = mode === 'create'
    const [pin, setPin] = useState('')
    const [confirmPin, setConfirmPin] = useState('')
    const [error, setError] = useState('')
    const inputRef = useRef(null)

    useEffect(() => { if (inputRef.current) inputRef.current.focus() }, [])

    function submit() {
      if (creating) {
        if (!/^\d{3}$/.test(pin)) { setError(t('pin.invalid')); return }
        if (pin !== confirmPin) { setError(t('pin.mismatch')); return }
        try { localStorage.setItem(WAREHOUSE_KEY, pin) } catch (e) {}
        onUnlock()
      } else {
        if (!pin) { setError(t('warehouse.needPin')); return }
        let saved = ''
        try { saved = localStorage.getItem(WAREHOUSE_KEY) || '' } catch (e) {}
        if (pin === saved) onUnlock()
        else { setError(t('warehouse.wrong')); setPin('') }
      }
    }

    const title = creating ? t('warehouse.createTitle') : t('warehouse.loginTitle')
    return h('div', { className: 'sn-dialog-layer', style: { zIndex: 1002 } },
      h('div', { className: 'sn-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
        h('div', { className: 'sn-dialog-head' }, h('h3', { className: 'sn-dialog-title' }, title)),
        h('div', { className: 'sn-dialog-body' },
          creating ? h('div', { className: 'sn-warn-box' }, t('warehouse.warning')) : null,
          h('input', {
            ref: inputRef,
            type: 'password',
            inputMode: 'numeric',
            autoComplete: 'off',
            maxLength: 3,
            className: 'sn-pin-input',
            value: pin,
            placeholder: creating ? t('warehouse.setPlaceholder') : t('warehouse.inputPlaceholder'),
            onChange: e => { setPin(e.target.value.replace(/[^0-9]/g, '').slice(0, 3)); setError('') },
            onKeyDown: e => { if (e.key === 'Enter') submit() },
            'aria-label': title,
          }),
          creating ? h('input', {
            type: 'password',
            inputMode: 'numeric',
            autoComplete: 'off',
            maxLength: 3,
            className: 'sn-pin-input',
            style: { marginTop: 10, fontSize: 18, letterSpacing: 4 },
            value: confirmPin,
            placeholder: t('warehouse.confirmPlaceholder'),
            onChange: e => { setConfirmPin(e.target.value.replace(/[^0-9]/g, '').slice(0, 3)); setError('') },
            onKeyDown: e => { if (e.key === 'Enter') submit() },
            'aria-label': t('warehouse.confirmPlaceholder'),
          }) : null,
          error ? h('p', { className: 'sn-error-text', role: 'alert' }, error) : null,
          h('div', { className: 'sn-dialog-actions' },
            h('button', { type: 'button', className: 'sn-btn-primary', onClick: submit }, t('action.ok')),
            onCancel ? h('button', { type: 'button', className: 'sn-btn-secondary', onClick: onCancel }, t('action.cancel')) : null
          )
        )
      )
    )
  }

  function SettingsSection({ t }) {
    const [hasSaved] = useState(() => {
      try { return !!localStorage.getItem(WAREHOUSE_KEY) } catch (e) { return false }
    })
    const [authed, setAuthed] = useState(false)
    return h('div', { className: 'sn-settings' },
      h('style', null, CSS),
      authed
        ? h(Fragment, null,
            h('h3', { className: 'sn-title sn-settings-title' }, t('warehouse.title')),
            h(NotesBoard, { t, allowCreate: false })
          )
        : h(WarehousePasswordDialog, { t, mode: hasSaved ? 'login' : 'create', onUnlock: () => setAuthed(true) })
    )
  }

  // ---------- overlay & entry ----------

  function StickyOverlay({ t, panel }) {
    const open = useFlag(panel)
    return h(Fragment, null,
      h('style', null, CSS),
      open ? h(NotesPanel, { t, onClose: () => panel.set(false) }) : null,
      h(ReminderHost, { t })
    )
  }

  function apply(ctx) {
    const slots = ctx.slots
    if (!slots) return
    if (ctx.locale) {
      ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), 'sticky-notes: dictionaries')
    }
    const panel = createFlagController(false)

    slots.inject('conversation.input.left', () => slots.register(
      { name: 'conversation.input.left', id: 'sticky-notes-btn', order: 10, locale: NS },
      (props) => h('button', {
        type: 'button',
        className: 'sn-btn',
        onClick: () => panel.set(!panel.get()),
        title: props.t('app.title'),
        'aria-label': props.t('app.title'),
      }, '📝')
    ))

    slots.inject('shell.overlay', () => slots.register(
      { name: 'shell.overlay', id: 'sticky-notes', order: 25, locale: NS },
      (props) => h(StickyOverlay, { t: props.t, panel })
    ))

    slots.inject('settings.section', () => slots.register(
      {
        name: 'settings.section',
        id: 'paopaocat-notes',
        order: 20,
        label: () => ctx.locale.bind(NS)('settings.label'),
        locale: NS,
      },
      (props) => h(SettingsSection, { t: props.t })
    ))
  }

  module.exports = { apply, inject }
  return module.exports
} });
