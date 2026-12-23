'use client'

import { useEffect, useRef, useState, type DragEvent, type FormEvent } from 'react'
import { Camera, Eye, EyeOff, ImagePlus, Pencil, RotateCcw, Trash2, Upload, X } from 'lucide-react'
import { LoadingBlock } from '@/components/app/SessionShell'
import { EmptyState, PageHeader, Panel } from '@/components/app/ui'
import { BeforeAfterSlider } from '@/components/gallery/BeforeAfterSlider'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Alert, Checkbox, Field, Input, Select, Textarea } from '@/components/ui/Form'
import { findTechnique, isAbdominoplasty, techniques } from '@/content/techniques'
import { api, API_URL, ApiError } from '@/lib/api'
import { cn } from '@/lib/cn'
import { useApi } from '@/lib/use-api'
import type { AdminProcedure, GalleryItem } from '@/types/api'

type StaffItem = GalleryItem & { procedureId?: string | null; updatedAt?: string }

/**
 * Las imágenes del panel se piden con la sesión (incluye no publicadas).
 * `v` cambia al editar, para que al cambiar una foto no se vea la anterior en caché.
 */
const staffImage = (g: StaffItem, which: 'antes' | 'despues') =>
  `${API_URL}/admin/gallery/${g.id}/${which}?v=${g.updatedAt ? Date.parse(g.updatedAt) : 0}`

/** fetch multipart (api() envía JSON) con el mismo manejo de errores. */
async function sendForm(path: string, method: 'POST' | 'PUT', body: FormData) {
  const res = await fetch(`${API_URL}${path}`, { method, credentials: 'include', body })
  const json = await res.json().catch(() => null)
  if (!res.ok) {
    const detail = json?.details
      ? Object.values(json.details as Record<string, string[]>)
          .flat()
          .filter(Boolean)[0]
      : null
    throw new ApiError(detail ?? json?.message ?? `Error ${res.status}`, res.status)
  }
}

const errorText = (err: unknown) =>
  err instanceof ApiError ? err.message : 'No se pudo guardar. Inténtalo de nuevo.'

export default function GalleryAdminPage() {
  const { data, error, reload } = useApi<StaffItem[]>('/admin/gallery')
  const { data: procedures } = useApi<AdminProcedure[]>('/admin/procedures')
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)
  const [editing, setEditing] = useState<StaffItem | null>(null)
  const formPanel = useRef<HTMLDivElement>(null)

  function startEdit(g: StaffItem) {
    setNotice(null)
    setEditing(g)
    // En celular el formulario queda debajo de las tarjetas: se lleva a la vista.
    requestAnimationFrame(() =>
      formPanel.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    )
  }

  async function togglePublished(g: StaffItem) {
    try {
      await api(`/admin/gallery/${g.id}`, {
        method: 'PATCH',
        body: { isPublished: !g.isPublished }
      })
      reload()
    } catch (err) {
      setNotice({ tone: 'error', text: errorText(err) })
    }
  }

  async function remove(g: StaffItem) {
    if (!window.confirm('¿Eliminar este resultado y sus fotos? No se puede deshacer.')) return
    try {
      await api(`/admin/gallery/${g.id}`, { method: 'DELETE' })
      if (editing?.id === g.id) setEditing(null)
      setNotice({ tone: 'success', text: 'Resultado eliminado.' })
      reload()
    } catch (err) {
      setNotice({ tone: 'error', text: errorText(err) })
    }
  }

  return (
    <>
      <PageHeader
        title="Galería de resultados"
        subtitle="Antes y después que se muestran en la web. Publica sólo con el consentimiento escrito del paciente."
      />
      {notice ? (
        <Alert tone={notice.tone} className="mb-6">
          {notice.text}
        </Alert>
      ) : null}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div>
          {error ? (
            <Alert tone="error">{error}</Alert>
          ) : !data ? (
            <LoadingBlock />
          ) : data.length === 0 ? (
            <Panel>
              <EmptyState
                title="Aún no hay resultados"
                text="Sube el primer antes y después con su consentimiento."
              />
            </Panel>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {data.map((g) => {
                const technique = findTechnique(g.technique)
                return (
                  <article
                    key={g.id}
                    className={cn(
                      'border bg-white',
                      editing?.id === g.id ? 'border-gold-500 ring-1 ring-gold-500' : 'border-line'
                    )}
                  >
                    <BeforeAfterSlider
                      before={staffImage(g, 'antes')}
                      after={staffImage(g, 'despues')}
                      label={technique?.title ?? g.procedure?.name ?? 'el procedimiento'}
                      className="aspect-[3/4]"
                      hint={false}
                    />
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-navy-900">
                            {g.procedure?.name ?? 'Sin procedimiento'}
                          </p>
                          {technique ? (
                            <p className="text-xs text-gold-700">{technique.title}</p>
                          ) : null}
                        </div>
                        {g.isPublished ? (
                          <Badge tone="success">
                            <Eye className="size-3" /> Publicado
                          </Badge>
                        ) : (
                          <Badge tone="muted">
                            <EyeOff className="size-3" /> Oculto
                          </Badge>
                        )}
                      </div>
                      {g.description ? (
                        <p className="mt-1 text-sm text-muted">{g.description}</p>
                      ) : null}
                      <p className="mt-2 text-[11px] text-muted">Consentimiento: {g.consentRef}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold">
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 text-navy-900 hover:underline"
                          onClick={() => startEdit(g)}
                        >
                          <Pencil className="size-3.5" /> Editar
                        </button>
                        <button
                          type="button"
                          className="text-gold-700 hover:underline"
                          onClick={() => togglePublished(g)}
                        >
                          {g.isPublished ? 'Ocultar de la web' : 'Publicar en la web'}
                        </button>
                        <button
                          type="button"
                          className="ml-auto inline-flex items-center gap-1 text-danger hover:underline"
                          onClick={() => remove(g)}
                        >
                          <Trash2 className="size-3.5" /> Eliminar
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
        <div ref={formPanel} className="scroll-mt-24 self-start">
          <GalleryForm
            // key: al pasar de "nuevo" a "editar" (o entre resultados) el formulario se reinicia
            key={editing?.id ?? 'nuevo'}
            item={editing}
            procedures={procedures ?? []}
            onCancel={() => setEditing(null)}
            onSaved={(text) => {
              setEditing(null)
              setNotice({ tone: 'success', text })
              reload()
            }}
            onError={(text) => setNotice({ tone: 'error', text })}
          />
        </div>
      </div>
    </>
  )
}

/** Formulario de "Nuevo resultado" y de "Editar resultado". */
function GalleryForm({
  item,
  procedures,
  onCancel,
  onSaved,
  onError
}: {
  item: StaffItem | null
  procedures: AdminProcedure[]
  onCancel: () => void
  onSaved: (message: string) => void
  onError: (message: string) => void
}) {
  const editing = Boolean(item)
  const [procedureId, setProcedureId] = useState(item?.procedureId ?? item?.procedure?.id ?? '')
  const [pending, setPending] = useState(false)
  // Cambia tras guardar un resultado nuevo para vaciar las vistas previas de las fotos.
  const [photosKey, setPhotosKey] = useState(0)
  const selected = procedures.find((p) => p.id === procedureId)
  const showTechnique = isAbdominoplasty(selected?.slug)

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const files = new FormData()
    for (const k of ['before', 'after']) {
      const file = f.get(k) as File | null
      if (file?.size) files.set(k, file)
    }
    const technique = showTechnique ? ((f.get('technique') as string) ?? '') : ''
    const description = ((f.get('description') as string) ?? '').trim()
    const consentRef = ((f.get('consentRef') as string) ?? '').trim()
    const isPublished = f.get('isPublished') === 'on'
    if (!item && (!files.has('before') || !files.has('after'))) {
      onError('Sube la foto de antes y la de después.')
      return
    }
    setPending(true)
    try {
      if (item) {
        await api(`/admin/gallery/${item.id}`, {
          method: 'PATCH',
          body: {
            procedureId: procedureId || null,
            technique: technique || null,
            description: description || null,
            consentRef,
            isPublished
          }
        })
        if (files.has('before') || files.has('after'))
          await sendForm(`/admin/gallery/${item.id}/images`, 'PUT', files)
        onSaved('Cambios guardados.')
      } else {
        files.set('procedureId', procedureId)
        files.set('technique', technique)
        files.set('description', description)
        files.set('consentRef', consentRef)
        files.set('isPublished', isPublished ? 'true' : 'false')
        await sendForm('/admin/gallery', 'POST', files)
        form.reset()
        setProcedureId('')
        setPhotosKey((k) => k + 1)
        onSaved('Resultado guardado.')
      }
    } catch (err) {
      onError(errorText(err))
    } finally {
      setPending(false)
    }
  }

  return (
    <Panel
      title={editing ? 'Editar resultado' : 'Nuevo resultado'}
      action={
        editing ? (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-navy-900"
          >
            <X className="size-3.5" /> Cancelar
          </button>
        ) : undefined
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <fieldset>
          <legend className="mb-2 text-xs font-semibold tracking-[0.12em] text-navy-900 uppercase">
            Fotos del resultado
          </legend>
          <div className="grid grid-cols-2 gap-3">
            <PhotoSlot
              key={`before-${photosKey}`}
              name="before"
              label="Antes"
              current={item ? staffImage(item, 'antes') : null}
            />
            <PhotoSlot
              key={`after-${photosKey}`}
              name="after"
              label="Después"
              current={item ? staffImage(item, 'despues') : null}
            />
          </div>
          <p className="mt-2 text-xs text-muted">
            {editing
              ? 'Toca una foto para cambiarla. La que no cambies se conserva.'
              : 'Toca cada recuadro o arrastra la foto.'}{' '}
            JPG, PNG, WEBP o HEIC, máximo 15 MB.
          </p>
        </fieldset>
        <Field label="Procedimiento" htmlFor="g-proc">
          <Select
            id="g-proc"
            name="procedureId"
            value={procedureId}
            onChange={(e) => setProcedureId(e.target.value)}
          >
            <option value="">Sin procedimiento</option>
            {procedures.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </Field>
        {showTechnique ? (
          <Field
            label="Técnica"
            htmlFor="g-tech"
            hint="La técnica insignia (efecto corset) se destaca en la página de inicio."
          >
            <Select id="g-tech" name="technique" defaultValue={item?.technique ?? ''}>
              <option value="">Sin especificar</option>
              {techniques.map((t) => (
                <option key={t.key} value={t.key}>
                  {t.title}
                  {t.subtitle ? ` (${t.subtitle})` : ''}
                </option>
              ))}
            </Select>
          </Field>
        ) : null}
        <Field
          label="Descripción"
          htmlFor="g-desc"
          hint="Opcional. Sin datos que identifiquen al paciente."
        >
          <Textarea
            id="g-desc"
            name="description"
            rows={3}
            maxLength={300}
            defaultValue={item?.description ?? ''}
          />
        </Field>
        <Field
          label="Consentimiento"
          htmlFor="g-consent"
          hint="Ej.: Consentimiento de uso de imagen firmado el 20/09/2026, archivo físico Pereira."
        >
          <Input
            id="g-consent"
            name="consentRef"
            required
            minLength={5}
            defaultValue={item?.consentRef ?? ''}
          />
        </Field>
        <Checkbox
          name="isPublished"
          label={editing ? 'Publicado en la web' : 'Publicar de una vez en la web'}
          defaultChecked={item?.isPublished ?? false}
        />
        <Button type="submit" className="w-full" disabled={pending}>
          {editing ? <Pencil className="size-4" /> : <Upload className="size-4" />}{' '}
          {pending ? 'Guardando…' : editing ? 'Guardar cambios' : 'Guardar resultado'}
        </Button>
      </form>
    </Panel>
  )
}

const MAX_PHOTO_BYTES = 15 * 1024 * 1024
const PHOTO_TYPES = 'image/jpeg,image/png,image/webp,image/heic,image/heif'

/**
 * Recuadro de una foto (antes o después): muestra la actual o la recién elegida,
 * se toca o se arrastra para cambiarla y permite deshacer el cambio.
 * El <input type="file"> sigue dentro del formulario, así el envío no cambia.
 */
function PhotoSlot({
  name,
  label,
  current
}: {
  name: 'before' | 'after'
  label: string
  current: string | null
}) {
  const input = useRef<HTMLInputElement>(null)
  const [picked, setPicked] = useState<{ url: string; name: string; size: number } | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)

  useEffect(() => () => (picked ? URL.revokeObjectURL(picked.url) : undefined), [picked])

  function take(file: File | undefined) {
    setProblem(null)
    if (!file) return
    if (!file.type.startsWith('image/')) return reject('Ese archivo no es una imagen.')
    if (file.size > MAX_PHOTO_BYTES) return reject('La foto pesa más de 15 MB.')
    setPicked({ url: URL.createObjectURL(file), name: file.name, size: file.size })
  }

  function reject(text: string) {
    clear()
    setProblem(text)
  }

  function clear() {
    if (input.current) input.current.value = ''
    setPicked(null)
  }

  function onDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (!file || !input.current) return
    const dt = new DataTransfer()
    dt.items.add(file)
    input.current.files = dt.files
    take(file)
  }

  const shown = picked?.url ?? current
  const id = `g-${name}`

  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          'group relative block aspect-[3/4] cursor-pointer overflow-hidden bg-cream-100 transition',
          'focus-within:ring-2 focus-within:ring-gold-500',
          shown ? 'border border-line' : 'border-2 border-dashed border-gold-500/50',
          dragging && 'border-gold-500 ring-2 ring-gold-500'
        )}
      >
        {shown ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- foto privada o vista previa local */}
            <img
              src={shown}
              alt={`Foto de ${label.toLowerCase()}`}
              className="size-full object-cover"
            />
            <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 bg-gradient-to-t from-navy-950/85 to-transparent px-2 pt-8 pb-3 text-xs font-semibold text-white">
              <Camera className="size-4" aria-hidden />
              Cambiar foto
            </span>
          </>
        ) : (
          <span className="flex size-full flex-col items-center justify-center gap-2 px-3 text-center">
            <span className="grid size-11 place-items-center rounded-full bg-white text-gold-700 shadow-sm">
              <ImagePlus className="size-5" aria-hidden />
            </span>
            <span className="text-sm font-semibold text-navy-900">Subir foto</span>
            <span className="text-[11px] leading-tight text-muted">Toca o arrastra aquí</span>
          </span>
        )}
        <span className="absolute top-2 left-2 bg-navy-900 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-white uppercase">
          {label}
        </span>
        {picked ? (
          <span className="absolute top-2 right-2 bg-gold-500 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-navy-950 uppercase">
            Nueva
          </span>
        ) : null}
        <input
          ref={input}
          id={id}
          name={name}
          type="file"
          accept={PHOTO_TYPES}
          className="sr-only"
          onChange={(e) => take(e.target.files?.[0])}
        />
      </label>
      {picked ? (
        <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px]">
          <span className="truncate text-muted" title={picked.name}>
            {picked.name} · {(picked.size / 1024 / 1024).toFixed(1)} MB
          </span>
          {current ? (
            <button
              type="button"
              onClick={clear}
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-navy-900 hover:underline"
            >
              <RotateCcw className="size-3" aria-hidden /> Deshacer
            </button>
          ) : (
            <button
              type="button"
              onClick={clear}
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-danger hover:underline"
            >
              <X className="size-3" aria-hidden /> Quitar
            </button>
          )}
        </div>
      ) : problem ? (
        <p className="mt-1.5 text-[11px] font-semibold text-danger">{problem}</p>
      ) : null}
    </div>
  )
}
