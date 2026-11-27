import { useEffect, useState } from 'react'
import './User.css'
import LogoutButton from './LogoutButton'
import Navigation from './Navigation'

function User() {
  const user = JSON.parse(sessionStorage.getItem('user') || '{}');
  const [projects, setProjects] = useState(null)
  const [error, setError] = useState('')
  const [creating, setCreating] = useState(false)
  const [message, setMessage] = useState('')
  const [section, setSection] = useState(0)

  useEffect(() => {
    if (!user.id) return

    const controller = new AbortController()

    async function loadProjects() {
      try {
        const response = await fetch(
          `http://localhost:3000/projects/user/${user.id}`,
          { signal: controller.signal }
        )

        if (!response.ok) {
          throw new Error('Impossible de récupérer les projets')
        }

        const data = await response.json()
        setProjects(data)
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(error.message)
          setProjects([])
        }
      }
    }

    loadProjects()
    return () => controller.abort()
  }, [user.id])

  async function createProject(event) {
    event.preventDefault()
    if (!user.id || creating || projects === null) return

    const form = event.currentTarget
    const data = new FormData(form)
    const name = data.get('name').trim()
    const description = data.get('description').trim()

    if (!name) {
      setMessage('Donne un nom au projet.')
      return
    }

    setCreating(true)
    setMessage('')
    try {
      const response = await fetch('http://localhost:3000/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description, owner_id: user.id }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Création impossible')

      setProjects((projects) => [{ id: result.id, name, description }, ...projects])
      form.reset()
      setError('')
      setMessage('Projet créé.')
      setSection(1)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setCreating(false)
    }
  }

  return (
    <main className="simple-page user-page">
      <Navigation
        sections={user.id ? ['Nouveau projet', 'Mes projets'] : ['Mes projets']}
        index={section}
        onChange={setSection}
      />
      <div className="page-header">
        <h1>Bienvenue {user.name || 'User'}</h1>
        <LogoutButton />
      </div>
      <p>Your personal space.</p>
      {error ? (
        <div role="alert">
          <p>{error}</p>
          <button className="retry-button" type="button" onClick={() => window.location.reload()}>Réessayer</button>
        </div>
      ) : null}
      {message ? <p role="status">{message}</p> : null}
      {user.id ? (
        <section hidden={section !== 0}>
          <h2>Nouveau projet</h2>
          <form className="new-project-form" onSubmit={createProject}>
            <label htmlFor="project-name">Nom du projet</label>
            <input id="project-name" name="name" type="text" maxLength={100} required />

            <label htmlFor="project-description">Description (facultative)</label>
            <textarea id="project-description" name="description" rows={3} />

            <button type="submit" disabled={creating || projects === null}>
              {creating ? 'Création…' : 'Créer le projet'}
            </button>
          </form>
        </section>
      ) : null}
      <section hidden={Boolean(user.id) && section !== 1}>
        <h2>Mes projets</h2>
        {!user.id ? (
          <p>Connecte-toi pour voir tes projets.</p>
        ) : error ? (
          <p role="alert">{error}</p>
        ) : projects === null ? (
          <p role="status">Chargement des projets…</p>
        ) : projects.length === 0 ? (
          <p>Aucun projet pour le moment.</p>
        ) : (
          <ul className="user-projects">
            {projects.map((project) => (
              <li key={project.id}>
                <h3><a href={`/projects/${project.id}`}>{project.name}</a></h3>
                <p>{project.description}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

export default User
