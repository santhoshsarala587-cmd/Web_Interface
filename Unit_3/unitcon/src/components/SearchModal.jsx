import Modal from './Modal.jsx'
import SearchBox from './SearchBox.jsx'
import Icon from './Icon.jsx'

export default function SearchModal({ onClose }) {
  return (
    <Modal onClose={onClose} label="Search converters" className="search-modal">
      <SearchBox variant="modal" autoFocus onNavigate={onClose} />
      <div className="modal-footer">
        <span><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
        <span><kbd>Enter</kbd> open</span>
        <span><kbd>Esc</kbd> close</span>
        <button type="button" className="icon-btn small modal-close" onClick={onClose} aria-label="Close search">
          <Icon name="x" size={16} />
        </button>
      </div>
    </Modal>
  )
}
