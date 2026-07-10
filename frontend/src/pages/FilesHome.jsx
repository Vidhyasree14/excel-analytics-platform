import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { files as filesApi } from '../api'

export default function FilesHome() {
  const [fileList, setFileList] = useState([])
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  const inputRef = useRef(null)
  const navigate = useNavigate()

  async function refresh() {
    try {
      setFileList(await filesApi.list())
    } catch (e) {
      setError('Could not load your files.')
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  async function handleFile(file) {
    setError('')
    setUploading(true)
    setProgress(0)
    try {
      const result = await filesApi.upload(file, setProgress)
      await refresh()
      navigate(`/files/${result.id}`)
    } catch (err) {
      setError(err.response?.data?.detail || 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  async function handleDelete(id, e) {
    e.stopPropagation()
    if (!confirm('Delete this file and its analysis?')) return
    await filesApi.remove(id)
    refresh()
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-5xl mx-auto px-6 md:px-10 py-10">
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragging(false)
            if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0])
          }}
          className={`relative overflow-hidden rounded-xl2 border-2 border-dashed text-center py-16 px-6 cursor-pointer transition-all ${
            dragging
              ? 'border-primary bg-primary/5 scale-[1.01]'
              : 'border-border dark:border-border-dark bg-surface dark:bg-surface-dark hover:border-primary/50'
          }`}
        >
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary-2 mx-auto mb-4 flex items-center justify-center shadow-glow">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>
          </div>
          <h2 className="font-display font-bold text-xl mb-1">Drop a spreadsheet here</h2>
          <p className="text-sm text-muted dark:text-muted-dark">.xlsx, .xls, or .csv — cleaned, analyzed, and ready for AI insight</p>
          {uploading && (
            <div className="mt-5 max-w-xs mx-auto">
              <div className="h-1.5 bg-surface-2 dark:bg-surface-2-dark rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-primary to-primary-2 transition-all rounded-full" style={{ width: `${progress}%` }} />
              </div>
              <p className="text-xs chip text-muted dark:text-muted-dark mt-1.5">{progress}%</p>
            </div>
          )}
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            className="hidden"
            onChange={(e) => e.target.files.length && handleFile(e.target.files[0])}
          />
        </div>

        {error && (
          <div className="mt-4 text-sm bg-rose-bg dark:bg-rose-bg-dark text-rose rounded-lg px-3 py-2">{error}</div>
        )}

        <div className="mt-10">
          <div className="flex items-baseline gap-3 mb-4">
            <h3 className="font-display font-bold text-lg">Your files</h3>
            <span className="text-xs chip text-muted dark:text-muted-dark">{fileList.length} uploaded</span>
          </div>

          {fileList.length === 0 ? (
            <p className="text-sm text-muted dark:text-muted-dark">Nothing uploaded yet — drop a file above to get started.</p>
          ) : (
            <div className="grid gap-3">
              {fileList.map((f) => (
                <div
                  key={f.id}
                  onClick={() => navigate(`/files/${f.id}`)}
                  className="card px-5 py-4 flex items-center justify-between cursor-pointer hover:border-primary/50 hover:shadow-soft transition-all"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-9 h-9 rounded-lg bg-emerald-bg dark:bg-emerald-bg-dark flex items-center justify-center shrink-0">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M3 9h18M3 15h18"/></svg>
                    </div>
                    <div>
                      <p className="font-medium text-sm">{f.original_name}</p>
                      <p className="text-xs chip text-muted dark:text-muted-dark mt-0.5">
                        {(f.size_bytes / 1024).toFixed(1)} kb · {f.sheet_names.length} sheet
                        {f.sheet_names.length !== 1 ? 's' : ''} · {new Date(f.uploaded_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => handleDelete(f.id, e)}
                    className="text-xs font-medium text-muted dark:text-muted-dark hover:text-rose border border-border dark:border-border-dark hover:border-rose rounded-full px-3 py-1.5 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
