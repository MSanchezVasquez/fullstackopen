import { useState, useEffect } from 'react'
import { Routes, Route,Navigate, useNavigate, Link } from 'react-router-dom'
import blogService from './services/blogs'
import loginService from './services/login'
import Menu from './components/Menu'
import LoginView from './components/LoginView'
import BlogView from './components/BlogView'
import CreateBlogView from './components/CreateBlogView'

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

  const handleLike = async (blog) => {
    if (!user) {
      notify('You must be logged in to like a blog', 'error')
      return
    }

    const updatedPayload = {
      title: blog.title,
      author: blog.author,
      url: blog.url,
      likes: blog.likes + 1,
      user: blog.user?.id || blog.user,
    }

    try {
      const returnedBlog = await blogService.update(blog.id, updatedPayload)
      const blogWithUser = { ...returnedBlog, user: blog.user }
      setBlogs(blogs.map((b) => (b.id === blog.id ? blogWithUser : b)))
    } catch {
      notify('Error updating likes', 'error')
    }
  }

  const handleRemove = async (blog) => {
    const confirmed = window.confirm(
      `Remove blog ${blog.title} by ${blog.author}?`,
    )
    if (!confirmed) {
      return false
    }

    try {
      await blogService.remove(blog.id)
      setBlogs(blogs.filter((b) => b.id !== blog.id))
      notify(`Removed ${blog.title}`, 'info')
      return true
    } catch {
      notify('Error removing blog', 'error')
      return false
    }
  }

  const handleCreate = async (newBlog) => {
    try {
      const createdBlog = await blogService.create(newBlog)
      const blogWithUser =
        createdBlog.user && typeof createdBlog.user === 'object'
          ? createdBlog
          : { ...createdBlog, user: { id: createdBlog.user || user.id, username: user.username, name: user.name } }

      setBlogs((prevBlogs) => prevBlogs.concat(blogWithUser))
      notify(
        `a new blog ${blogWithUser.title} by ${blogWithUser.author} added`,
        'info',
      )
      return true
    } catch {
      notify('Error creating blog', 'error')
      return false
    }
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
              <ul>
                {sortedBlogs.map((blog) => (
                  <li key={blog.id}>
                    <Link to={`/blogs/${blog.id}`}>
                      {blog.title} by {blog.author}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          }
        />
        <Route path="/login" element={<LoginView onLogin={handleLogin} />} />
        <Route
          path="/blogs/:id"
          element={
            <BlogView
              blogs={blogs}
              user={user}
              onLike={handleLike}
              onRemove={handleRemove}
            />
          }
        />
        <Route
          path="/create"
          element={
            user ? (
              <CreateBlogView onCreate={handleCreate} />
            ) : (
              <Navigate replace to="/login" />
            )
          }
        />
      </Routes>
    </div>
  )
}

export default App
