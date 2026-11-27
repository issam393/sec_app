import { useEffect, useState } from 'react'
import LogoutButton from './LogoutButton'
import Navigation from './Navigation'
import './Project.css'

async function request(url, options) {
  const response = await fetch(url, options)
  const data = await response.json()
  if (!response.ok) throw new Error(data.message || 'Erreur de requête')
  return data
}

function Project({ id }) {
  const user = JSON.parse(sessionStorage.getItem('user') || '{}')
  const [project, setProject] = useState(null)
  const [comments, setComments] = useState([])
  const [content, setContent] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [section, setSection] = useState(0)
  const url = `http://localhost:3000/projects/${id}`

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const options = { signal: controller.signal }
        const project = await request(url, options)
        const comments = await request(`${url}/comments`, options)
        setProject(project)
        setComments(comments)
      } catch (error) {
        if (!controller.signal.aborted) setError(error.message)
      }
    }

    load()
    return () => controller.abort()
  }, [url])

  async function addComment(event) {
    event.preventDefault()
    if (!user.id || !content.trim() || sending) return

    setSending(true)
    setMessage('')
    try {
      const comment = await request(`${url}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id, content }),
      })
      setComments((comments) => [...comments, { ...comment, name: user.name }])
      setContent('')
      setMessage('Commentaire publié.')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <main className="simple-page project-page">
      <Navigation
        sections={project && !error ? ['Détail du projet', 'Commentaires'] : []}
        index={section}
        onChange={setSection}
      />
      <div className="page-header">
        <h1>Projet #{id}</h1>
        {user.id ? <LogoutButton /> : null}
      </div>

      {error ? <div role="alert"><p>{error}</p><button className="retry-button" type="button" onClick={() => window.location.reload()}>Réessayer</button></div> : !project ? (
        <p role="status">Chargement du projet…</p>
      ) : (
        <>
          <section hidden={section !== 0}>
            <h2>{project.name}</h2>
            <p className="project-description">{project.description}</p>
          </section>
          <section hidden={section !== 1}>
            <h2>Commentaires</h2>
            {comments.length === 0 ? <p>Aucun commentaire.</p> : (
              <ul className="project-comments">
                {comments.map((comment) => (
                  <li key={comment.id}>
                    <strong>{comment.name}</strong>
                    <p>{comment.content}</p>
                  </li>
                ))}
              </ul>
            )}

            {user.id ? (
              <form className="project-comment-form" onSubmit={addComment}>
                <label htmlFor="comment">Ton commentaire</label>
                <textarea id="comment" value={content} onChange={(event) => setContent(event.target.value)} rows={3} required />
                <button type="submit" disabled={sending || !content.trim()}>
                  {sending ? 'Envoi…' : 'Publier'}
                </button>
                <p role="status">{message}</p>
              </form>
            ) : <p>Connecte-toi depuis l’accueil pour commenter.</p>}
          </section>
        </>
      )}
    </main>
  )
}

export default Project
