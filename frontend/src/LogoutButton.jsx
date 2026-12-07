import { useState } from 'react'
import './LogoutButton.css'

function LogoutButton() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function logout() {
    setPending(true)
    setError('')

    try {
      const response = await fetch('http://localhost:3000/logout', {
        method: 'POST',
        credentials: 'include',
      })
      if (!response.ok) throw new Error('Déconnexion impossible')
      sessionStorage.removeItem('user')
      window.location.replace('/')
    } catch {
      setError('La déconnexion a échoué. Réessaie.')
      setPending(false)
    }
  }

  return (
    <>
      <button className="logout-button" type="button" onClick={logout} disabled={pending}>
        {pending ? 'Déconnexion…' : 'Déconnexion'}
      </button>
      {error && <span role="alert">{error}</span>}
    </>
  )
}

export default LogoutButton
