import { useEffect, useState } from 'react'
import { CheckCircle2, FileText, ImageOff, Loader2, Save, Upload } from 'lucide-react'
import { useAuth } from '../../../context/AuthContext.jsx'
import { PageHeader, ErrorBanner } from '../training/DashboardCoursesPage.jsx'
import { AppLoader } from '../../../components/ui/AppLoader.jsx'
import { inputCls, labelCls } from '../../../components/admin/certificates/CertDrawer.jsx'
import { EmailTemplatesEditor } from '../../../components/admin/certificates/EmailTemplatesEditor.jsx'
import { CertificateDesignSection } from '../../../components/admin/certificates/CertificateDesignSection.jsx'
import { CertificateWordingEditor } from '../../../components/admin/certificates/CertificateWordingEditor.jsx'
import {
  fetchCertSettings, updateCertSettings, uploadCertSignature, signatureImagePath, fetchPrivateImageUrl,
  openPrivatePdf, certificateSamplePath,
} from '../../../lib/certificateApi.js'

const MAX_BYTES = 2 * 1024 * 1024

function Card({ title, description, children }) {
  return (
    <section className="relative overflow-hidden rounded-[28px] border-2 border-line/50 bg-white p-7 shadow-xl shadow-navy/5">
      <div className="absolute left-0 top-0 h-1 w-full bg-navy" />
      <h3 className="font-display text-lg font-bold text-navy">{title}</h3>
      {description && <p className="mt-1 max-w-2xl text-[13px] text-navy/55">{description}</p>}
      <div className="mt-6">{children}</div>
    </section>
  )
}

export function DashboardCertSettingsPage() {
  const { token } = useAuth()
  const [settings, setSettings] = useState(null)
  const [form, setForm] = useState(null)
  const [sigUrl, setSigUrl] = useState(null)
  const [sigVersion, setSigVersion] = useState(0)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [opening, setOpening] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchCertSettings(token)
      .then((d) => { if (!cancelled) { setSettings(d.settings); setForm(d.settings) } })
      .catch((err) => { if (!cancelled) setError(err.message || 'Could not load the settings') })
    return () => { cancelled = true }
  }, [token])

  // The signature is private: fetched with the admin login and shown from memory.
  useEffect(() => {
    if (!settings?.hasSignature) return undefined
    let url = null
    let cancelled = false
    fetchPrivateImageUrl(signatureImagePath, token)
      .then((u) => { url = u; if (!cancelled) setSigUrl(u) })
      .catch(() => { if (!cancelled) setSigUrl(null) })
    return () => { cancelled = true; if (url) URL.revokeObjectURL(url) }
  }, [token, settings?.hasSignature, sigVersion])

  const save = async () => {
    setError(''); setNotice('')
    if (!form.signatureName.trim() || !form.signatureTitle.trim() || !form.companyName.trim() || !form.contactEmail.trim()) {
      setError('All fields are required.'); return
    }
    setSaving(true)
    try {
      const d = await updateCertSettings(token, {
        signatureName: form.signatureName, signatureTitle: form.signatureTitle, contactEmail: form.contactEmail, companyName: form.companyName,
      })
      setSettings(d.settings); setForm(d.settings); setNotice('Settings saved.')
    } catch (err) { setError(err.message || 'Could not save') } finally { setSaving(false) }
  }

  const pickSignature = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    setError(''); setNotice('')
    if (!file) return
    if (!['image/png', 'image/jpeg'].includes(file.type)) { setError('The signature must be a PNG or JPG file.'); return }
    if (file.size > MAX_BYTES) { setError('The signature image is too large (2 MB at most).'); return }
    setUploading(true)
    try {
      const d = await uploadCertSignature(token, file)
      setSettings(d.settings); setSigVersion((v) => v + 1); setNotice('Signature uploaded. It is added to every certificate approved from now on.')
    } catch (err) { setError(err.message || 'Could not upload the signature') } finally { setUploading(false) }
  }

  const openSample = async (variant) => {
    setError(''); setOpening(variant)
    try { await openPrivatePdf(certificateSamplePath(variant), token) } catch (err) { setError(err.message || 'Could not open the sample') } finally { setOpening('') }
  }

  if (!form && !error) return <AppLoader variant="section" label="Loading settings" />

  return (
    <div className="space-y-8 pb-20">
      <PageHeader title="Certificate settings" subtitle="The General Manager's signature and caption printed on every certificate, and the details used in emails to trainees. Only admins can see this page." />
      {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}
      {notice && (
        <p role="status" className="flex items-center gap-2 rounded-2xl border-2 border-emerald-200 bg-emerald-50 px-5 py-4 text-[13px] font-semibold text-emerald-800">
          <CheckCircle2 size={16} /> {notice}
        </p>
      )}

      {form && (
        <>
          <Card title="General Manager's signature" description="Added automatically to every certificate when it is approved. Use a PNG with a transparent background for the best result.">
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex h-28 w-64 items-center justify-center rounded-2xl border-2 border-dashed border-line bg-[#F7F8FA]">
                {settings.hasSignature && sigUrl
                  ? <img src={sigUrl} alt="Current signature" className="max-h-24 max-w-[15rem] object-contain" />
                  : <span className="flex flex-col items-center gap-1 text-[12px] font-semibold text-navy/40"><ImageOff size={20} /> {settings.hasSignature ? 'Loading…' : 'No signature yet'}</span>}
              </div>
              <label className="flex cursor-pointer items-center gap-2 rounded-2xl bg-navy px-5 py-3 text-[12px] font-black uppercase tracking-widest text-white transition hover:bg-navy-deep">
                {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />} {settings.hasSignature ? 'Replace signature' : 'Upload signature'}
                <input type="file" accept="image/png,image/jpeg" className="sr-only" onChange={pickSignature} disabled={uploading} />
              </label>
            </div>
            <p className="mt-3 text-[12px] text-navy/50">Certificates already issued keep the signature they were issued with.</p>
          </Card>

          <Card title="Text under the signature">
            <div className="grid gap-5 md:grid-cols-2">
              <div><label className={labelCls} htmlFor="s-name">Name *</label><input id="s-name" className={`mt-1.5 ${inputCls}`} maxLength={100} value={form.signatureName} onChange={(e) => setForm({ ...form, signatureName: e.target.value })} /></div>
              <div><label className={labelCls} htmlFor="s-title">Title *</label><input id="s-title" className={`mt-1.5 ${inputCls}`} maxLength={100} value={form.signatureTitle} onChange={(e) => setForm({ ...form, signatureTitle: e.target.value })} /></div>
            </div>
          </Card>

          <Card title="Details used in emails to trainees" description="Fill in {{contact_email}} and {{company_name}} in the certificate and “not passed” emails.">
            <div className="grid gap-5 md:grid-cols-2">
              <div><label className={labelCls} htmlFor="s-email">Contact email *</label><input id="s-email" type="email" className={`mt-1.5 ${inputCls}`} maxLength={255} value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} /></div>
              <div><label className={labelCls} htmlFor="s-company">Company name *</label><input id="s-company" className={`mt-1.5 ${inputCls}`} maxLength={100} value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} /></div>
            </div>
            <div className="mt-6 flex justify-end">
              <button type="button" onClick={save} disabled={saving} className="flex items-center gap-2 rounded-2xl bg-navy px-6 py-3 text-[12px] font-black uppercase tracking-widest text-white transition hover:bg-navy-deep disabled:opacity-40">
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save settings
              </button>
            </div>
          </Card>

          <Card title="Emails to trainees" description="Edit the text without touching code. Placeholders in double braces are replaced with each trainee's details when the email is sent.">
            <EmailTemplatesEditor token={token} onError={setError} onSaved={(m) => { setError(''); setNotice(m) }} />
          </Card>

          <Card title="Certificate design" description="Use the built-in design, or upload your own design for all certificates.">
            <CertificateDesignSection token={token} settings={settings} onSettings={setSettings}
              onError={setError} onNotice={(m) => { setError(''); setNotice(m) }} />
          </Card>

          <Card title="Certificate wording" description="Change any fixed text printed on certificates. Certificates already issued keep the wording they were issued with.">
            <CertificateWordingEditor token={token} onError={setError} onNotice={(m) => { setError(''); setNotice(m) }} />
          </Card>

          <Card title="Check the design" description="A sample certificate with made-up details, using the current signature, caption and the first active partner. Marked SAMPLE.">
            <div className="flex flex-wrap gap-3">
              {[['standard', 'Open sample certificate'], ['long', 'Open sample with very long text']].map(([v, label]) => (
                <button key={v} type="button" onClick={() => openSample(v)} disabled={Boolean(opening)}
                  className="flex items-center gap-2 rounded-2xl border-2 border-line bg-white px-5 py-3 text-[13px] font-bold text-navy transition hover:border-navy disabled:opacity-50">
                  {opening === v ? <Loader2 size={16} className="animate-spin" /> : <FileText size={16} />} {label}
                </button>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  )
}
