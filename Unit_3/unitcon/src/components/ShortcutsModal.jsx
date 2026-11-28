import Modal from './Modal.jsx'
import Icon from './Icon.jsx'
import { isMac } from '../utils/dom.js'

export default function ShortcutsModal({ onClose }) {
  const mod = isMac() ? '⌘' : 'Ctrl'
  const rows = [
    { keys: [mod, 'K'], text: 'Open search' },
    { keys: ['/'], text: 'Open search (when not typing)' },
    { keys: ['↑', '↓'], text: 'Move through search results' },
    { keys: ['Enter'], text: 'Open the selected result' },
    { keys: ['S'], text: 'Swap units on a converter page (when not typing)' },
    { keys: ['?'], text: 'Show this help' },
    { keys: ['Esc'], text: 'Close dialogs and menus' },
  ]
  return (
    <Modal onClose={onClose} label="Keyboard shortcuts" className="help-modal">
      <div className="modal-head">
        <h2>Keyboard shortcuts</h2>
        <button type="button" className="icon-btn small" onClick={onClose} aria-label="Close shortcuts">
          <Icon name="x" size={16} />
        </button>
      </div>
      <dl className="shortcut-list">
        {rows.map((r) => (
          <div className="shortcut-row" key={r.text}>
            <dt>{r.keys.map((k) => <kbd key={k}>{k}</kbd>)}</dt>
            <dd>{r.text}</dd>
          </div>
        ))}
      </dl>
      <p className="modal-note">Shortcuts that use a single key never trigger while you are typing in a field.</p>
    </Modal>
  )
}
