import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import Admin from './Admin.jsx'
import User from './User.jsx'
import Project from './Project.jsx'

const path = window.location.pathname.replace(/\/$/, '')
const projectPath = path.match(/^\/projects\/(\d+)$/)
const requiresLogin = path === '/admin' || path === '/user' || Boolean(projectPath)

let user = null
try {
  user = JSON.parse(sessionStorage.getItem('user') || 'null')
} catch {
  sessionStorage.removeItem('user')
}

const loggedIn = user !== null && Number.isInteger(user.id) && user.id > 0

if (requiresLogin && !loggedIn) {
  sessionStorage.removeItem('user')
  window.location.replace('/')
} else if (path === '/admin' && user.role !== 'admin') {
  window.location.replace('/user')
} else {
  let page = <App />

  if (path === '/admin') page = <Admin />
  if (path === '/user') page = <User />
  if (projectPath) page = <Project id={projectPath[1]} />

  createRoot(document.getElementById('root')).render(
    <StrictMode>
      {page}
    </StrictMode>,
  )
}
