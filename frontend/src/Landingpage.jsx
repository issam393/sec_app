import { useRef, useState } from "react"
import "./Landingpage.css"
import LogoutButton from './LogoutButton'
import Navigation from './Navigation'

function Landingpage() {
  const user = JSON.parse(sessionStorage.getItem('user') || '{}')
  const [form, setForm] = useState("login")
  const dialog = useRef(null)
  const [section, setSection] = useState(0)
  const [sending, setSending] = useState(false)

  function openForm(type) {
    setForm(type)
    setMessage('')
    dialog.current.showModal()
  }
  const [message, setMessage] = useState('');

  async function HandleSubmit(event) {
    
    event.preventDefault();
    if (sending) return;
    setSending(true);


    setMessage('');

    const data = new FormData(event.currentTarget);

    try {
      const response = await fetch(`http://localhost:3000/${form}`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: data.get('name'),
          email: data.get('email'),
          password: data.get('password'),
        })
      })

      const result = await response.json();
      setMessage(result.message);

      if (response.ok && form === 'register') {
        setForm('login');
        setMessage('Compte créé. Connecte-toi avec tes identifiants.');
      }

      if (response.ok && form === 'login') {
        sessionStorage.setItem('user', JSON.stringify(result.user));
      
        window.location.href =
          result.user.role === 'admin' ? '/admin' : '/user';
      }
    } catch (error) {
      console.log(error)
      setMessage('Impossible de contacter le serveur.')
    } finally {
      setSending(false)
    }
  }

  return (
    <>

      <nav>
        <div className="logo">
          <h1>Linux Web App</h1>
        </div>
        <ul className="nav-links">
          <li><button type="button" aria-pressed={section === 0} onClick={() => setSection(0)}>Accueil</button></li>
          <li><button type="button" aria-pressed={section === 1} onClick={() => setSection(1)}>À propos</button></li>
          <li><button type="button" aria-pressed={section === 2} onClick={() => setSection(2)}>Contact</button></li>
        </ul>

      <div className="butttons">
        {user.id ? (
          <>
            <span className="connected-user">Bonjour {user.name}</span>
            <LogoutButton />
          </>
        ) : (
          <>
        <button className="register-button" onClick={() => openForm("register")}>register</button>
        <button className="login-button" onClick={() => openForm("login")}>login</button>
          </>
        )}
      </div>
      </nav>
      
      <Navigation sections={['Accueil', 'À propos', 'Contact']} index={section} onChange={setSection} />
      <section className="hero" hidden={section !== 0}>
        <div className="hero-content">
          <h1>Welcome to Linux Web App</h1>
          <p>This is a simple landing page for our Linux web application.</p>
        </div>
      </section>

      <section className="landing-section" hidden={section !== 1}>
        <h2>À propos</h2>
        <p>Linux Web App permet de créer des projets, de consulter leurs détails et de partager des commentaires.</p>
        <p>Connecte-toi, ouvre « Mon espace », puis choisis « Nouveau projet » ou « Mes projets ».</p>
        {user.id ? <a href={user.role === 'admin' ? '/admin' : '/user'}>Ouvrir mon espace</a> : <button type="button" onClick={() => openForm('register')}>Créer un compte</button>}
      </section>

      <section className="landing-section" hidden={section !== 2}>
        <h2>Contact et assistance</h2>
        <p>Pour une question sur ton compte ou le laboratoire, adresse-toi à l’administrateur qui t’a fourni l’accès.</p>
        <p>Pour consulter tes projets ou laisser un commentaire, ouvre ton espace après connexion.</p>
        {user.id ? <a href={user.role === 'admin' ? '/admin' : '/user'}>Ouvrir mon espace</a> : <button type="button" onClick={() => openForm('login')}>Se connecter</button>}
      </section>

      <dialog ref={dialog} className="auth-box" aria-labelledby="auth-title">
        <button className="auth-close" type="button" aria-label="Close" onClick={() => dialog.current.close()}>
          ×
        </button>
        <h2 id="auth-title">{form === "register" ? "Create an account" : "Welcome back"}</h2>
        <p>{form === "register" ? "Register to get started." : "Log in to your account."}</p>

        <form key={form} onSubmit={HandleSubmit}>
          {form === "register" && (
            <label>
              Name
              <input name="name" type="text" autoComplete="name" required />
            </label>
          )}
          <label>
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label>
            Password
            <input name="password" type="password" autoComplete={form === "register" ? "new-password" : "current-password"} required />
          </label>
          <button className="auth-submit" type="submit" disabled={sending}>
            {sending ? "Envoi…" : form === "register" ? "Register" : "Login"}
          </button>
        </form>
        <p role="status">{message}</p>
        <p className="auth-switch">
          {form === "register" ? "Already have an account? " : "Don't have an account? "}
          <button type="button" disabled={sending} onClick={() => { setForm(form === "register" ? "login" : "register"); setMessage('') }}>
            {form === "register" ? "Login" : "Register"}
          </button>
        </p>
      </dialog>
    </>
  )
}

export default Landingpage
