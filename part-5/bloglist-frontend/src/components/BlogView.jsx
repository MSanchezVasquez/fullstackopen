import { useParams, useNavigate } from 'react-router-dom'

const BlogView = ({ blogs, user, onLike, onRemove }) => {
  const { id } = useParams()
  const navigate = useNavigate()
  const blog = blogs.find((b) => b.id === id)

  if (!blog) {
    return null
  }

  const canRemove = user && blog.user && blog.user.username === user.username

  const handleDelete = async () => {
    const ok = await onRemove(blog)
    if (ok) {
      navigate('/')
    }
  }

  return (
    <div>
      <h2>
        {blog.author}: {blog.title}
      </h2>
      <div>
        <a href={blog.url} target="_blank" rel="noreferrer">
          {blog.url}
        </a>
      </div>
      <div>
        likes {blog.likes}{' '}
        {user && (
          <button type="button" onClick={() => onLike(blog)}>
            like
          </button>
        )}
      </div>
      <div>Added by {blog.user?.name}</div>
      {canRemove && (
        <button type="button" onClick={handleDelete}>
          remove
        </button>
      )}
    </div>
  )
}

export default BlogView
