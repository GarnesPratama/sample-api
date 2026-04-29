import { useState } from 'react'
import type { FormEvent } from 'react'
import './App.css'

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE'

type ResultState = {
  ok: boolean
  status: number
  statusText: string
  body: string
} | null

const defaultPayload = {
  username: 'demo@example.com',
  password: 'password123',
}

const defaultEndpoint = 'http://localhost:8001/auth/login'
const defaultHeaders = 'X-Requested-With: api-login-sandbox'

const methodsWithBody: HttpMethod[] = ['POST', 'PUT']

function parseCustomHeaders(headerText: string) {
  const headers: Record<string, string> = {}
  const lines = headerText.split('\n')

  for (const line of lines) {
    const trimmedLine = line.trim()

    if (!trimmedLine) {
      continue
    }

    const separatorIndex = trimmedLine.indexOf(':')

    if (separatorIndex === -1) {
      throw new Error(`Format header tidak valid: "${trimmedLine}"`)
    }

    const name = trimmedLine.slice(0, separatorIndex).trim()
    const value = trimmedLine.slice(separatorIndex + 1).trim()

    if (!name || !value) {
      throw new Error(`Format header tidak valid: "${trimmedLine}"`)
    }

    headers[name] = value
  }

  return headers
}

function App() {
  const [endpoint, setEndpoint] = useState("")
  const [method, setMethod] = useState<HttpMethod>('POST')
  const [body, setBody] = useState(JSON.stringify(defaultPayload, null, 2))
  const [customHeaders, setCustomHeaders] = useState(defaultHeaders)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ResultState>(null)
  const [error, setError] = useState('')

  const canSendBody = methodsWithBody.includes(method)
  let requestBody = body
  let bodyPreviewError = ''
  let requestHeaders = ''
  let headerPreviewError = ''

  if (canSendBody) {
    try {
      requestBody = JSON.stringify(JSON.parse(body), null, 2)
    } catch {
      bodyPreviewError = 'Body JSON tidak valid.'
    }
  }

  try {
    requestHeaders = JSON.stringify(
      {
        ...(canSendBody ? { 'Content-Type': 'application/json' } : {}),
        ...parseCustomHeaders(customHeaders),
      },
      null,
      2,
    )
  } catch (caughtError) {
    headerPreviewError =
      caughtError instanceof Error ? caughtError.message : 'Format header tidak valid.'
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setResult(null)

    try {
      const parsedBody = canSendBody ? JSON.stringify(JSON.parse(body)) : undefined
      const headers = {
        ...(canSendBody ? { 'Content-Type': 'application/json' } : {}),
        ...parseCustomHeaders(customHeaders),
      }

      const response = await fetch(endpoint, {
        method,
        headers,
        ...(parsedBody ? { body: parsedBody } : {}),
      })

      const rawText = await response.text()
      let prettyBody = rawText

      try {
        prettyBody = JSON.stringify(JSON.parse(rawText), null, 2)
      } catch {
        if (!rawText) {
          prettyBody = 'Response body kosong'
        }
      }

      setResult({
        ok: response.ok,
        status: response.status,
        statusText: response.statusText,
        body: prettyBody,
      })
    } catch (caughtError) {
      if (caughtError instanceof Error) {
        setError(caughtError.message)
      } else {
        setError('Terjadi error yang tidak dikenali saat memanggil API.')
      }
    } finally {
      setLoading(false)
    }
  }

  function handleReset() {
    setEndpoint(defaultEndpoint)
    setMethod('POST')
    setBody(JSON.stringify(defaultPayload, null, 2))
    setCustomHeaders(defaultHeaders)
    setResult(null)
    setError('')
  }

  return (
    <main className="app-shell">
      <section className="intro-card">
        <p className="eyebrow">API Testing Sandbox</p>
        <h1>Sample API</h1>
        {/* <p className="intro-copy">
          Ubah URL API, isi kredensial, lalu kirim request dan lihat response
          langsung di halaman ini.
        </p> */}

        <div className="tips-grid">
          <article className="tip-card">
            <span className="tip-label">Default endpoint</span>
            <strong>Local auth endpoint</strong>
            <p>Default ke `localhost` biar cocok buat ngetes backend kamu.</p>
          </article>
          <article className="tip-card">
            <span className="tip-label">Payload JSON</span>
            <strong>Username + password</strong>
            <p>Tinggal ubah kalau backend kamu pakai nama field lain.</p>
          </article>
        </div>
      </section>

      <section className="workspace-card">
        <form className="login-form" onSubmit={handleSubmit}>
          <div className="field-group field-group-wide">
            <label htmlFor="endpoint">API endpoint</label>
            <input
              id="endpoint"
              name="endpoint"
              type="url"
              value={endpoint}
              onChange={(event) => setEndpoint(event.target.value)}
              placeholder="input your URL"
              required
            />
          </div>

          <div className="field-row">
            <div className="field-group">
              <label htmlFor="method">Method</label>
              <select
                id="method"
                name="method"
                value={method}
                onChange={(event) => setMethod(event.target.value as HttpMethod)}
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
              </select>
            </div>

            {canSendBody && (
              <div className="field-group">
                <label htmlFor="bodyFormat">Body format</label>
                <input id="bodyFormat" name="bodyFormat" type="text" value="JSON" readOnly />
              </div>
            )}
          </div>

          {canSendBody && (
            <div className="field-group field-group-wide">
              <label htmlFor="requestBody">Custom field / JSON body</label>
              <textarea
                id="requestBody"
                name="requestBody"
                value={body}
                onChange={(event) => setBody(event.target.value)}
                placeholder={'{\n  "username": "demo@example.com",\n  "password": "password123"\n}'}
                rows={8}
              />
            </div>
          )}

          <div className="field-group field-group-wide">
            <label htmlFor="customHeaders">Custom header</label>
            <textarea
              id="customHeaders"
              name="customHeaders"
              value={customHeaders}
              onChange={(event) => setCustomHeaders(event.target.value)}
              placeholder="Authorization: Bearer token&#10;X-Custom-Header: value"
              rows={4}
            />
          </div>

          <div className="actions">
            <button className="primary-button" type="submit" disabled={loading}>
              {loading ? 'Sending request...' : 'Test API'}
            </button>
            <button
              className="secondary-button"
              type="button"
              onClick={handleReset}
              disabled={loading}
            >
              Reset
            </button>
          </div>
        </form>

        <div className="response-panel">
          <div className="panel-block">
            <div className="panel-heading">
              <h2>Request</h2>
              <span className="badge badge-neutral">{method}</span>
            </div>
            <pre>{`Headers:\n${headerPreviewError || requestHeaders}\n\nBody:\n${canSendBody ? bodyPreviewError || requestBody : 'Tidak dikirim untuk method ini'
              }`}</pre>
          </div>

          <div className="panel-block">
            <div className="panel-heading">
              <h2>Response</h2>
              {result ? (
                <span className={`badge ${result.ok ? 'badge-success' : 'badge-error'}`}>
                  {result.status} {result.statusText}
                </span>
              ) : (
                <span className="badge badge-neutral">Belum ada hasil</span>
              )}
            </div>

            {error ? (
              <div className="status-message status-error">{error}</div>
            ) : result ? (
              <pre>{result.body}</pre>
            ) : (
              <div className="status-message">
                Submit form untuk lihat hasil response dari API login.
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}

export default App
