import { useEffect, useState } from 'react'
import './Admin.css'
import LogoutButton from './LogoutButton'
import Navigation from './Navigation'

function Admin() {
  const user = JSON.parse(sessionStorage.getItem('user') || '{}')
  const [section, setSection] = useState(0)
  const [users, setUsers] = useState([])
  const [projects, setProjects] = useState([])
  const [ownerId, setOwnerId] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const [users, projects] = await Promise.all(['users', 'projects'].map(async (route) => {
          const response = await fetch(`http://localhost:3000/admin/${route}`, {
            credentials: 'include',
            signal: controller.signal,
          })
          const data = await response.json()
          if (!response.ok) throw new Error(data.message || 'Chargement impossible')
          return data
        }))
        setUsers(users)
        setProjects(projects)
      } catch (error) {
        if (!controller.signal.aborted) setError(error.message)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    load()
    return () => controller.abort()
  }, [refresh])

  function reload() {
    setLoading(true)
    setError('')
    setRefresh((value) => value + 1)
  }

  const visibleProjects = projects.filter((project) => !ownerId || String(project.owner_id) === ownerId)

  return (
    <main className="simple-page admin-page">
      <Navigation sections={['Utilisateurs', 'Projets']} index={section} onChange={setSection} />
      <div className="page-header">
        <h1>Bienvenue {user.name || 'Admin'}</h1>
        <LogoutButton />
      </div>
      <p>Consulte les utilisateurs et leurs projets.</p>
      <button className="admin-action" type="button" onClick={reload} disabled={loading}>
        {loading ? 'Chargement…' : 'Actualiser'}
      </button>
      {error ? <p role="alert">{error}</p> : null}

      <section hidden={section !== 0}>
        <h2>Utilisateurs</h2>
        {loading ? <p role="status">Chargement des utilisateurs…</p> : error ? <p>Utilise « Actualiser » pour réessayer.</p> : users.length === 0 ? <p>Aucun utilisateur enregistré.</p> : (
          <ul className="admin-list">
            {users.map((member) => (
              <li key={member.id}>
                <strong>{member.name}</strong>
                <p>{member.email} · {member.role}</p>
                <button className="admin-action" type="button" onClick={() => { setOwnerId(String(member.id)); setSection(1) }}>
                  Voir ses projets
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section hidden={section !== 1}>
        <h2>Projets</h2>
        <div className="admin-tools">
          <a className="admin-action" href="/user">Nouveau projet</a>
          <label htmlFor="owner-filter">Propriétaire</label>
          <select id="owner-filter" value={ownerId} onChange={(event) => setOwnerId(event.target.value)}>
            <option value="">Tous les utilisateurs</option>
            {users.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
          </select>
        </div>
        {loading ? <p role="status">Chargement des projets…</p> : error ? <p>Utilise « Actualiser » pour réessayer.</p> : visibleProjects.length === 0 ? <p>Aucun projet pour cette sélection.</p> : (
          <ul className="admin-list">
            {visibleProjects.map((project) => (
              <li key={project.id}>
                <h3><a href={`/projects/${project.id}`}>{project.name}</a></h3>
                <p>{project.description}</p>
                <small>Propriétaire : {project.owner_name}</small>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

export default Admin
