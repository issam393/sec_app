import './LogoutButton.css'

function LogoutButton() {
  function logout() {
    sessionStorage.removeItem('user')
    window.location.replace('/')
  }

  return (
    <button className="logout-button" type="button" onClick={logout}>
      Déconnexion
    </button>
  )
}

export default LogoutButton
