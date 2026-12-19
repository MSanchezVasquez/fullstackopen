import { useState, useEffect } from 'react'
import { Routes, Route, useNavigate } from 'react-router-dom'
import blogService from './services/blogs'
import loginService from './services/login'
import Menu from './components/Menu'
import LoginView from './components/LoginView'
import Blog from './components/Blog'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(null)
  const [notification, setNotification] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    blogService.getAll().then((initialBlogs) => {
      setBlogs(initialBlogs)
    })
  }, [])

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogappUser')
    if (loggedUserJSON) {
      const parsedUser = JSON.parse(loggedUserJSON)
      setUser(parsedUser)
      blogService.setToken(parsedUser.token)
    }
  }, [])

  const notify = (message, type = 'info') => {
    setNotification({ message, type })
    setTimeout(() => {
      setNotification(null)
    }, 4000)
  }

  const handleLogin = async (credentials) => {
    try {
      const loggedUser = await loginService.login(credentials)
      window.localStorage.setItem(
        'loggedBlogappUser',
        JSON.stringify(loggedUser),
      )
      blogService.setToken(loggedUser.token)
      setUser(loggedUser)
      notify(`Welcome ${loggedUser.name}`, 'info')
      return true
    } catch {
      notify('Wrong username or password', 'error')
      return false
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem('loggedBlogappUser')
    blogService.setToken(null)
    setUser(null)
    navigate('/')
  }

  const sortedBlogs = [...blogs].sort((a, b) => b.likes - a.likes)

  return (
    <div>
      <Menu user={user} onLogout={handleLogout} />

      {notification && (
        <div
          className={notification.type === 'error' ? 'error' : 'notification'}
        >
          {notification.message}
        </div>
      )}

      <Routes>
        <Route
          path="/"
          element={
            <div>
              <h2>blogs</h2>
              {sortedBlogs.map((blog) => (
                <Blog key={blog.id} blog={blog} user={user} />
              ))}
            </div>
          }
        />
        <Route path="/login" element={<LoginView onLogin={handleLogin} />} />
      </Routes>
    </div>
  )
}

export default App
