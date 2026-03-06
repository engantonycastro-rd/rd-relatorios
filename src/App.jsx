import { useState, useRef, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { generatePDF } from './utils/generatePDF'
import {
  PlusCircle, Trash2, ImagePlus, FileDown, Settings,
  GripVertical, ChevronUp, ChevronDown, Eye, X, RefreshCw
} from 'lucide-react'
import './App.css'

const INITIAL_INFO = {
  obra: 'REFORMA DO PRÉDIO PRINCIPAL SEAD DA ESCOLA DO GOVERNO',
  local: 'NATAL/RN',
  medicao: '2',
  data: new Date().toLocaleDateString('pt-BR'),
}

let photoIdCounter = 1

function genId() { return photoIdCounter++ }

export default function App() {
  const [info, setInfo] = useState(INITIAL_INFO)
  const [photos, setPhotos] = useState([])
  const [activeTab, setActiveTab] = useState('editor') // 'editor' | 'preview' | 'config'
  const [generating, setGenerating] = useState(false)
  const [notification, setNotification] = useState(null)
  const [dragging, setDragging] = useState(null)
  const dragOver = useRef(null)

  const notify = (msg, type = 'success') => {
    setNotification({ msg, type })
    setTimeout(() => setNotification(null), 3000)
  }

  const onDropGlobal = useCallback((acceptedFiles) => {
    const newPhotos = acceptedFiles.map(file => ({
      id: genId(),
      file,
      url: URL.createObjectURL(file),
      caption: '',
      name: file.name,
    }))
    setPhotos(prev => [...prev, ...newPhotos])
    notify(`${newPhotos.length} foto(s) adicionada(s)!`)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: onDropGlobal,
    accept: { 'image/*': [] },
    multiple: true,
  })

  const updateCaption = (id, caption) => {
    setPhotos(prev => prev.map(p => p.id === id ? { ...p, caption } : p))
  }

  const removePhoto = (id) => {
    setPhotos(prev => {
      const p = prev.find(x => x.id === id)
      if (p) URL.revokeObjectURL(p.url)
      return prev.filter(x => x.id !== id)
    })
  }

  const movePhoto = (id, dir) => {
    setPhotos(prev => {
      const idx = prev.findIndex(p => p.id === id)
      if (idx < 0) return prev
      const next = [...prev]
      const swap = idx + dir
      if (swap < 0 || swap >= next.length) return prev
      ;[next[idx], next[swap]] = [next[swap], next[idx]]
      return next
    })
  }

  // Drag & drop reorder
  const handleDragStart = (id) => setDragging(id)
  const handleDragEnterCard = (id) => { dragOver.current = id }
  const handleDragEnd = () => {
    if (dragging !== null && dragOver.current !== null && dragging !== dragOver.current) {
      setPhotos(prev => {
        const arr = [...prev]
        const from = arr.findIndex(p => p.id === dragging)
        const to = arr.findIndex(p => p.id === dragOver.current)
        const [item] = arr.splice(from, 1)
        arr.splice(to, 0, item)
        return arr
      })
    }
    setDragging(null)
    dragOver.current = null
  }

  const handleGenerate = async () => {
    if (photos.length === 0) { notify('Adicione ao menos uma foto!', 'error'); return }
    setGenerating(true)
    try {
      await generatePDF(info, photos)
      notify('Relatório gerado com sucesso!')
    } catch (e) {
      console.error(e)
      notify('Erro ao gerar PDF. Tente novamente.', 'error')
    } finally {
      setGenerating(false)
    }
  }

  const clearAll = () => {
    photos.forEach(p => URL.revokeObjectURL(p.url))
    setPhotos([])
    notify('Todas as fotos foram removidas.')
  }

  return (
    <div className="app">
      {/* ─── Header ─── */}
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <div className="brand-logo">
              <span className="logo-rd">RD</span>
            </div>
            <div className="brand-text">
              <span className="brand-title">RD Soluções</span>
              <span className="brand-sub">Gerador de Relatório Fotográfico</span>
            </div>
          </div>
          <nav className="tabs">
            {[
              { id: 'editor', label: 'Editor' },
              { id: 'config', label: 'Dados da Obra' },
              { id: 'preview', label: 'Prévia' },
            ].map(t => (
              <button
                key={t.id}
                className={`tab-btn ${activeTab === t.id ? 'active' : ''}`}
                onClick={() => setActiveTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </nav>
          <button
            className="btn-generate"
            onClick={handleGenerate}
            disabled={generating || photos.length === 0}
          >
            {generating
              ? <><RefreshCw size={16} className="spin" /> Gerando…</>
              : <><FileDown size={16} /> Gerar PDF</>}
          </button>
        </div>
      </header>

      {/* ─── Notification ─── */}
      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.msg}
        </div>
      )}

      {/* ─── Main ─── */}
      <main className="app-main">

        {/* CONFIG TAB */}
        {activeTab === 'config' && (
          <section className="config-panel fade-in">
            <h2 className="panel-title"><Settings size={18}/> Dados da Obra</h2>
            <div className="config-grid">
              {[
                { label: 'Obra / Descrição', key: 'obra', full: true },
                { label: 'Local', key: 'local' },
                { label: 'Medição Nº', key: 'medicao' },
                { label: 'Data', key: 'data' },
              ].map(f => (
                <div key={f.key} className={`field ${f.full ? 'full' : ''}`}>
                  <label>{f.label}</label>
                  <input
                    value={info[f.key]}
                    onChange={e => setInfo(prev => ({ ...prev, [f.key]: e.target.value }))}
                    placeholder={f.label}
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* PREVIEW TAB */}
        {activeTab === 'preview' && (
          <section className="preview-panel fade-in">
            <h2 className="panel-title"><Eye size={18}/> Prévia do Relatório</h2>
            <div className="report-preview">
              <ReportPreview info={info} photos={photos} />
            </div>
          </section>
        )}

        {/* EDITOR TAB */}
        {activeTab === 'editor' && (
          <section className="editor-panel fade-in">
            {/* Drop zone */}
            <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
              <input {...getInputProps()} />
              <ImagePlus size={36} />
              <p className="drop-title">Arraste fotos aqui ou clique para selecionar</p>
              <p className="drop-sub">PNG, JPG, WEBP • múltiplas fotos permitidas</p>
            </div>

            {photos.length > 0 && (
              <>
                <div className="editor-toolbar">
                  <span className="photo-count">{photos.length} foto(s) adicionada(s)</span>
                  <button className="btn-clear" onClick={clearAll}>
                    <Trash2 size={14}/> Limpar tudo
                  </button>
                </div>

                <div className="photo-grid">
                  {photos.map((photo, idx) => (
                    <div
                      key={photo.id}
                      className={`photo-card ${dragging === photo.id ? 'dragging' : ''}`}
                      draggable
                      onDragStart={() => handleDragStart(photo.id)}
                      onDragEnter={() => handleDragEnterCard(photo.id)}
                      onDragEnd={handleDragEnd}
                      onDragOver={e => e.preventDefault()}
                    >
                      <div className="card-header">
                        <span className="card-num">Figura {idx + 1}</span>
                        <div className="card-actions">
                          <button onClick={() => movePhoto(photo.id, -1)} disabled={idx === 0} title="Mover para cima">
                            <ChevronUp size={14}/>
                          </button>
                          <button onClick={() => movePhoto(photo.id, 1)} disabled={idx === photos.length - 1} title="Mover para baixo">
                            <ChevronDown size={14}/>
                          </button>
                          <GripVertical size={14} className="drag-handle" title="Arrastar para reordenar"/>
                          <button className="btn-remove" onClick={() => removePhoto(photo.id)} title="Remover">
                            <X size={14}/>
                          </button>
                        </div>
                      </div>
                      <div className="card-img-wrap">
                        <img src={photo.url} alt={photo.caption || photo.name} />
                      </div>
                      <div className="card-caption">
                        <input
                          value={photo.caption}
                          onChange={e => updateCaption(photo.id, e.target.value)}
                          placeholder={`Legenda da Figura ${idx + 1}…`}
                        />
                      </div>
                    </div>
                  ))}

                  {/* Add more card */}
                  <label className="photo-card add-card">
                    <input type="file" accept="image/*" multiple hidden onChange={e => {
                      const files = Array.from(e.target.files)
                      const newPhotos = files.map(file => ({
                        id: genId(), file, url: URL.createObjectURL(file),
                        caption: '', name: file.name,
                      }))
                      setPhotos(prev => [...prev, ...newPhotos])
                      e.target.value = ''
                      notify(`${newPhotos.length} foto(s) adicionada(s)!`)
                    }}/>
                    <PlusCircle size={32}/>
                    <span>Adicionar mais fotos</span>
                  </label>
                </div>
              </>
            )}
          </section>
        )}
      </main>

      {/* ─── Footer ─── */}
      <footer className="app-footer">
        RD Soluções Ltda · CNPJ 43.357.757/0001-40 · Rua Bela Vista, 874, Jardins, São Gonçalo do Amarante/RN
      </footer>
    </div>
  )
}

/* ─── Report Preview Component ─── */
function ReportPreview({ info, photos }) {
  if (photos.length === 0) {
    return <p className="empty-preview">Nenhuma foto adicionada ainda.</p>
  }

  const rows = []
  for (let i = 0; i < photos.length; i += 2) {
    rows.push(photos.slice(i, i + 2))
  }

  return (
    <div className="rp-page">
      <div className="rp-header">
        <div className="rp-logo-cell">
          <div className="rp-logo">RD<br/><span>CONSTRUTORA</span></div>
        </div>
        <div className="rp-info-block">
          <div className="rp-company">RD SOLUÇÕES LTDA</div>
          <div className="rp-cnpj">CNPJ: 43.357.757/0001-40</div>
          <div className="rp-address">RUA BELA VISTA, 874, JARDINS, SÃO GONÇALO DO AMARANTE/RN – CEP: 59293-576</div>
          <div className="rp-contact">email: rd_solucoes@outlook.com / tel.: (84) 99641-8124</div>
          <table className="rp-meta">
            <tbody>
              <tr>
                <td className="lbl">OBRA:</td>
                <td className="val" colSpan={3}>{info.obra}</td>
                <td className="lbl">LOCAL:</td>
                <td className="val">{info.local}</td>
              </tr>
              <tr>
                <td className="lbl">MEDIÇÃO:</td>
                <td className="val">{info.medicao}</td>
                <td className="lbl">EMPRESA EXECUTORA</td>
                <td className="val">RD SOLUÇÕES LTDA</td>
                <td className="lbl">DATA:</td>
                <td className="val">{info.data}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="rp-section-title">REGISTRO FOTOGRÁFICO DOS SERVIÇOS EXECUTADOS:</div>

      <div className="rp-photos">
        {rows.map((row, ri) => (
          <div key={ri} className="rp-row">
            {row.map((photo, ci) => (
              <div key={photo.id} className="rp-cell">
                <div className="rp-img-wrap">
                  <img src={photo.url} alt={photo.caption}/>
                </div>
                <div className="rp-caption">
                  Figura {ri * 2 + ci + 1}{photo.caption ? `: ${photo.caption}` : ''}
                </div>
              </div>
            ))}
            {row.length === 1 && <div className="rp-cell empty"/>}
          </div>
        ))}
      </div>
    </div>
  )
}
