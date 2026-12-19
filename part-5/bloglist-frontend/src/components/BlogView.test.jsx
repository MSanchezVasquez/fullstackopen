import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { describe, test, expect, vi } from 'vitest'
import BlogView from './BlogView'

describe('<BlogView />', () => {
  const blog = {
    id: '69ca37cc1234567890abcdef',
    title: 'The Single Responsibility Principle',
    author: 'Robert C. Martin',
    url: 'https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleResponsibilityPrinciple.html',
    likes: 5,
    user: {
      id: 'user-1',
      username: 'mluukkai',
      name: 'Matti Luukkainen',
    },
  }

  const renderBlogView = ({
    user = null,
    onLike = vi.fn(),
    onRemove = vi.fn(),
  } = {}) => {
    render(
      <MemoryRouter initialEntries={[`/blogs/${blog.id}`]}>
        <Routes>
          <Route path="/" element={<div>blogs list</div>} />
          <Route
            path="/blogs/:id"
            element={
              <BlogView
                blogs={[blog]}
                user={user}
                onLike={onLike}
                onRemove={onRemove}
              />
            }
          />
        </Routes>
      </MemoryRouter>,
    )
  }

  test('shows blog info and likes without buttons for unauthenticated users', () => {
    renderBlogView({ user: null })

    expect(
      screen.getByText('Robert C. Martin: The Single Responsibility Principle'),
    ).toBeVisible()
    expect(screen.getByRole('link', { name: blog.url })).toBeVisible()
    expect(screen.getByText('likes 5', { exact: false })).toBeVisible()
    expect(screen.getByText('Added by Matti Luukkainen')).toBeVisible()

    expect(
      screen.queryByRole('button', { name: 'like' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'remove' }),
    ).not.toBeInTheDocument()
  })

  test('shows only the like button for authenticated users who are not the creator', async () => {
    const otherUser = {
      id: 'user-2',
      username: 'otheruser',
      name: 'Other User',
    }
    const mockLike = vi.fn()
    const user = userEvent.setup()

    renderBlogView({ user: otherUser, onLike: mockLike })

    expect(
      screen.getByText('Robert C. Martin: The Single Responsibility Principle'),
    ).toBeVisible()
    expect(screen.getByText('likes 5', { exact: false })).toBeVisible()

    const likeButton = screen.getByRole('button', { name: 'like' })
    expect(likeButton).toBeVisible()
    expect(
      screen.queryByRole('button', { name: 'remove' }),
    ).not.toBeInTheDocument()

    await user.click(likeButton)
    expect(mockLike).toHaveBeenCalledTimes(1)
    expect(mockLike).toHaveBeenCalledWith(blog)
  })

  test('shows both like and remove buttons for the blog creator', async () => {
    const creatorUser = {
      id: 'user-1',
      username: 'mluukkai',
      name: 'Matti Luukkainen',
    }
    const mockRemove = vi.fn().mockResolvedValue(true)
    const user = userEvent.setup()

    renderBlogView({ user: creatorUser, onRemove: mockRemove })

    expect(
      screen.getByText('Robert C. Martin: The Single Responsibility Principle'),
    ).toBeVisible()
    expect(screen.getByText('likes 5', { exact: false })).toBeVisible()

    const likeButton = screen.getByRole('button', { name: 'like' })
    const removeButton = screen.getByRole('button', { name: 'remove' })
    expect(likeButton).toBeVisible()
    expect(removeButton).toBeVisible()

    await user.click(removeButton)
    expect(mockRemove).toHaveBeenCalledTimes(1)
    expect(mockRemove).toHaveBeenCalledWith(blog)
    expect(await screen.findByText('blogs list')).toBeVisible()
  })
})
