import { useEffect, useState } from 'react'

async function api(path, method = 'GET', body, token = '') {
  const response = await fetch(`/api${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  })

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error('Access denied. Check your login.')
    }
    if (response.status === 409) {
      throw new Error('This email is already registered.')
    }
    throw new Error(`Request failed (${response.status})`)
  }

  const text = await response.text()
  if (!text) return null

  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

function App() {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [token, setToken] = useState(
    () => sessionStorage.getItem('token') || ''
  )
  const [message, setMessage] = useState('')
  const [feed, setFeed] = useState([])
  const [myPosts, setMyPosts] = useState([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [published, setPublished] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [busy, setBusy] = useState(false)

  async function refreshPosts() {
    try {
      setFeed(await api('/posts'))
      if (token) {
        setMyPosts(await api('/my-posts', 'GET', undefined, token))
      } else {
        setMyPosts([])
      }
    } catch (error) {
      setMessage(error.message)
    }
  }

  useEffect(() => {
    refreshPosts()
  }, [token])

  async function handleAuth(event) {
    event.preventDefault()
    setMessage('')
    setBusy(true)

    try {
      if (mode === 'register') {
        await api('/auth/register', 'POST', {
          name, email, password
        })
        setMode('login')
        setMessage('Account created. Please log in.')
      } else {
        const data = await api('/auth/login', 'POST', {
          email, password
        })
        sessionStorage.setItem('token', data.token)
        setToken(data.token)
        setMessage('Login successful.')
      }
      setPassword('')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusy(false)
    }
  }

  function clearEditor() {
    setTitle('')
    setContent('')
    setPublished(false)
    setEditingId(null)
  }

  function logout() {
    sessionStorage.removeItem('token')
    setToken('')
    setMyPosts([])
    setPassword('')
    setMode('login')
    setMessage('Logged out.')
    clearEditor()
  }

  async function savePost(event) {
    event.preventDefault()
    setMessage('')
    setBusy(true)

    try {
      const path = editingId === null
        ? '/posts'
        : `/posts/${editingId}`

      await api(
        path,
        editingId === null ? 'POST' : 'PUT',
        { title, content, published },
        token
      )

      setMessage('Post saved successfully.')
      clearEditor()
      await refreshPosts()
    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusy(false)
    }
  }

  function editPost(post) {
    setEditingId(post.id)
    setTitle(post.title)
    setContent(post.content)
    setPublished(post.published)
    setMessage('Editing post.')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function deletePost(id) {
    if (!window.confirm('Delete this post permanently?')) return

    setBusy(true)
    try {
      await api(`/posts/${id}`, 'DELETE', undefined, token)
      if (editingId === id) clearEditor()
      setMessage('Post deleted.')
      await refreshPosts()
    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="page">
      <header className="card">
        <h1>Full-Stack Blog</h1>
        <p>Write, publish and explore blog posts.</p>
        {token && (
          <button className="secondary" onClick={logout}>
            Logout
          </button>
        )}
      </header>

      {message && <p className="notice" role="status">{message}</p>}

      {!token ? (
        <section className="card">
          <h2>{mode === 'login' ? 'Login' : 'Register'}</h2>
          <form onSubmit={handleAuth}>
            {mode === 'register' && (
              <input
                placeholder="Name"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            )}
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              minLength={mode === 'register' ? 8 : undefined}
              required
            />
            <button disabled={busy}>
              {mode === 'login' ? 'Login' : 'Register'}
            </button>
          </form>
          <button
            className="secondary"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login')
              setMessage('')
            }}
          >
            {mode === 'login' ? 'Create an account' : 'Back to login'}
          </button>
        </section>
      ) : (
        <>
          <section className="card">
            <h2>{editingId === null ? 'Create Post' : 'Edit Post'}</h2>
            <form onSubmit={savePost}>
              <input
                placeholder="Post title"
                value={title}
                maxLength={255}
                onChange={e => setTitle(e.target.value)}
                required
              />
              <textarea
                placeholder="Write your content here"
                value={content}
                onChange={e => setContent(e.target.value)}
                rows={7}
                required
              />
              <label>
                <input
                  type="checkbox"
                  checked={published}
                  onChange={e => setPublished(e.target.checked)}
                />
                Publish post
              </label>
              <button disabled={busy}>Save Post</button>
              {editingId !== null && (
                <button
                  type="button"
                  className="secondary"
                  onClick={clearEditor}
                >
                  Cancel Edit
                </button>
              )}
            </form>
          </section>

          <section className="card">
            <h2>My Dashboard</h2>
            {myPosts.length === 0 && <p>No posts yet.</p>}
            {myPosts.map(post => (
              <article className="post" key={post.id}>
                <h3>{post.title}</h3>
                <p>{post.published ? 'Published' : 'Draft'}</p>
                <button onClick={() => editPost(post)}>Edit</button>
                <button
                  className="danger"
                  disabled={busy}
                  onClick={() => deletePost(post.id)}
                >
                  Delete
                </button>
              </article>
            ))}
          </section>
        </>
      )}

      <section className="card">
        <h2>Published Posts</h2>
        {feed.length === 0 && <p>No published posts yet.</p>}
        {feed.map(post => (
          <article className="post" key={post.id}>
            <h3>{post.title}</h3>
            <small>By {post.author}</small>
            <p className="content">{post.content}</p>
          </article>
        ))}
      </section>
    </main>
  )
}

export default App