import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { imageSrc } from '../api/client'
import { useAuth } from '../context/authContext'
import { ROLE_LABELS } from '../labels'

export function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function onLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <>
      <header className="navbar">
        <Link to="/" className="brand">
          ⛰ Planinarske staze
        </Link>
        <nav>
          <NavLink to="/" end>
            Staze
          </NavLink>
          {user?.role === 'author' && (
            <>
              <NavLink to="/my-trails">Moje staze</NavLink>
              <NavLink to="/trails/new">Nova staza</NavLink>
            </>
          )}
          {user && <NavLink to="/favorites">Omiljene</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin">Administracija</NavLink>}
        </nav>
        <div className="nav-user">
          {user ? (
            <>
              <NavLink to="/profile" className="nav-profile">
                {user.profileImageUrl && <img src={imageSrc(user.profileImageUrl)} alt="" className="avatar sm" />}
                {user.firstName} <small>({ROLE_LABELS[user.role]})</small>
              </NavLink>
              <button onClick={onLogout}>Odjava</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Prijava</NavLink>
              <NavLink to="/register">Registracija</NavLink>
            </>
          )}
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  )
}
