import { Link } from 'react-router-dom'

const Menu = ({ user, onLogout }) => {
  const padding = { paddingRight: 8 }

  return (
    <nav style={{ marginBottom: 12 }}>
      <Link style={padding} to="/">
        blogs
      </Link>
      {user ? (
        <>
          <Link style={padding} to="/create">
            new blog
          </Link>
          <button type="button" onClick={onLogout}>
            logout
          </button>
        </>
      ) : (
        <Link style={padding} to="/login">
          login
        </Link>
      )}
    </nav>
  )
}

export default Menu