import './Navigation.css'

function Navigation({ sections = [], index = 0, onChange }) {
  const user = JSON.parse(sessionStorage.getItem('user') || '{}')

  return (
    <div className="navigation-wrap">
      <nav className="navigation-bar" aria-label="Navigation entre les sections">
        <a href="/">Accueil</a>
        <button type="button" disabled={index === 0 || sections.length === 0} onClick={() => onChange(index - 1)}>
          ← Retour
        </button>
        <button type="button" disabled={index >= sections.length - 1} onClick={() => onChange(index + 1)}>
          Avancer →
        </button>
        {user.id ? <a href={user.role === 'admin' ? '/admin' : '/user'}>Mon espace</a> : null}
        {sections.length > 0 ? <p className="navigation-position" role="status">{index + 1} / {sections.length} — {sections[index]}</p> : null}
        {sections.length > 1 ? (
          <div className="section-shortcuts" role="group" aria-label="Choisir une section">
            {sections.map((section, position) => (
              <button key={section} type="button" aria-pressed={index === position} onClick={() => onChange(position)}>
                {section}
              </button>
            ))}
          </div>
        ) : null}
      </nav>
    </div>
  )
}

export default Navigation
