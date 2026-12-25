import { useEffect, useState } from 'react'
import { Download, FileText, ImageOff, Loader2, RotateCcw, Upload } from 'lucide-react'
import {
  uploadCertDesign, removeCertDesign, designImagePath, layoutGuidePath, fetchPrivateImageUrl, openPrivatePdf, certificateSamplePath,
} from '../../../lib/certificateApi.js'

const MAX_BYTES = 5 * 1024 * 1024
const MIN = { w: 2000, h: 1414 }

// Reads an image's pixel size in the browser (the server checks again).
const imageSize = (file) => new Promise((resolve) => {
  const url = URL.createObjectURL(file)
  const img = new Image()
  img.onload = () => { resolve({ w: img.naturalWidth, h: img.naturalHeight }); URL.revokeObjectURL(url) }
  img.onerror = () => { resolve(null); URL.revokeObjectURL(url) }
  img.src = url
})

// One uploaded design for all certificates: the frame, background and Afriosh
// logo. The system adds the text, partner logo, QR code and signature.
export function CertificateDesignSection({ token, settings, onSettings, onError, onNotice }) {
  const [preview, setPreview] = useState(null)
  const [busy, setBusy] = useState('')

  useEffect(() => {
    if (!settings.hasDesign) return undefined
    let url = null
    let cancelled = false
    fetchPrivateImageUrl(designImagePath, token)
      .then((u) => { url = u; if (!cancelled) setPreview(u) })
      .catch(() => { if (!cancelled) setPreview(null) })
    return () => { cancelled = true; if (url) URL.revokeObjectURL(url) }
  }, [token, settings.hasDesign, settings.designVersion])

  const run = async (what, fn) => { setBusy(what); onError(''); try { await fn() } catch (err) { onError(err.message || 'Something went wrong') } finally { setBusy('') } }

  const pick = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    run('upload', async () => {
      if (!['image/png', 'image/jpeg'].includes(file.type)) throw new Error('The design must be a PNG or JPG file.')
      if (file.size > MAX_BYTES) throw new Error('The design image is too large (5 MB at most).')
      const size = await imageSize(file)
      if (size && size.w <= size.h) throw new Error(`The design must be landscape. This one is ${size.w} × ${size.h} pixels.`)
      if (size && (size.w < MIN.w || size.h < MIN.h)) throw new Error(`The design is too small to print sharply: at least ${MIN.w} × ${MIN.h} pixels are needed. This one is ${size.w} × ${size.h}.`)
      const d = await uploadCertDesign(token, file)
      onSettings({ ...d.settings, designVersion: Date.now() })
      onNotice('Design uploaded. Certificates approved from now on use it. Open the sample to check it.')
    })
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex aspect-[1.414] w-72 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-line bg-[#F7F8FA]">
          {settings.hasDesign && preview
            ? <img src={preview} alt="Current certificate design" className="h-full w-full object-contain" />
            : <span className="flex flex-col items-center gap-1 px-4 text-center text-[12px] font-semibold text-navy/45"><ImageOff size={20} /> {settings.hasDesign ? 'Loading…' : 'Using the built-in design (red and black frame)'}</span>}
        </div>
        <div className="flex-1 space-y-3">
          <p className="text-[13px] font-bold text-navy">Now using: {settings.hasDesign ? 'your uploaded design' : 'the built-in design'}</p>
          <div className="flex flex-wrap gap-2">
            <label className="flex cursor-pointer items-center gap-2 rounded-2xl bg-navy px-4 py-2.5 text-[12px] font-black uppercase tracking-widest text-white transition hover:bg-navy-deep">
              {busy === 'upload' ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />} {settings.hasDesign ? 'Replace design' : 'Upload design'}
              <input type="file" accept="image/png,image/jpeg" className="sr-only" onChange={pick} disabled={Boolean(busy)} />
            </label>
            <button type="button" disabled={Boolean(busy)} onClick={() => run('guide', () => openPrivatePdf(layoutGuidePath, token))}
              className="flex items-center gap-2 rounded-2xl border-2 border-line px-4 py-2.5 text-[12px] font-bold text-navy hover:border-navy disabled:opacity-50">
              {busy === 'guide' ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />} Layout guide for the designer
            </button>
            <button type="button" disabled={Boolean(busy)} onClick={() => run('sample', () => openPrivatePdf(certificateSamplePath('standard'), token))}
              className="flex items-center gap-2 rounded-2xl border-2 border-line px-4 py-2.5 text-[12px] font-bold text-navy hover:border-navy disabled:opacity-50">
              {busy === 'sample' ? <Loader2 size={15} className="animate-spin" /> : <FileText size={15} />} Preview with sample details
            </button>
            {settings.hasDesign && (
              <button type="button" disabled={Boolean(busy)} onClick={() => run('remove', async () => {
                if (!window.confirm('Go back to the built-in design for certificates approved from now on?')) return
                const d = await removeCertDesign(token)
                onSettings(d.settings)
                onNotice('Back to the built-in design. Certificates already issued keep their design.')
              })} className="flex items-center gap-2 rounded-2xl border-2 border-red-200 px-4 py-2.5 text-[12px] font-bold text-red-600 hover:bg-red-50 disabled:opacity-50">
                {busy === 'remove' ? <Loader2 size={15} className="animate-spin" /> : <RotateCcw size={15} />} Use built-in design
              </button>
            )}
          </div>
          <ul className="list-disc space-y-1 pl-5 text-[12px] text-navy/60">
            <li>A4 landscape image (about 1.41 times wider than tall), PNG or JPG, at least 2000 × 1414 pixels, up to 5 MB.</li>
            <li>It provides the frame, background and Afriosh logo. The system adds the text, partner logo, QR code and signature in fixed places: the layout guide shows where, so the designer can leave those areas plain.</li>
            <li>Certificates already issued keep the design they were issued with.</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
