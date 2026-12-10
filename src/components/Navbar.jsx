import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { supabase } from '../services/supabase.js'

export default function Navbar() {
  const { usuario } = useAuth()
  const linkClass = ({ isActive }) => isActive ? 'nav-link is-active' : 'nav-link'

  async function cerrarSesion() {
    await supabase?.auth.signOut()
  }

  return (
    <header className="site-header">
      <Link to="/" className="site-brand">Objetos Perdidos UTP</Link>
      <nav className="site-nav" aria-label="Navegación principal">
        <NavLink to="/" end className={linkClass}>Inicio</NavLink>
        <NavLink to="/objetos" className={linkClass}>Buscar objetos</NavLink>
        <NavLink to="/reportar" className={linkClass}>Reportar objeto</NavLink>
        {usuario ? (
          <button className="nav-button" type="button" onClick={cerrarSesion}>Cerrar sesión</button>
        ) : <NavLink to="/acceso" className={linkClass}>Ingresar</NavLink>}
      </nav>
    </header>
  )
}
