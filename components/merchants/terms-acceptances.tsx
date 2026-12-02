"use client"

import { useEffect, useState } from "react"
import { loadTermsAcceptances, loadAcceptedTermsHTML, type TermsAcceptance } from "@/lib/api/merchant-terms"

function SignedAgreement({ merchantId, version }: { merchantId: string; version: string }) {
  const [html, setHTML] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  async function show() {
    setBusy(true); setError(null)
    try { setHTML((await loadAcceptedTermsHTML(merchantId, version)).html) }
    catch (err) { setError(err instanceof Error ? err.message : "Unable to load signed agreement") }
    finally { setBusy(false) }
  }
  return <div className="mt-3">
    {html ? <><button className="mb-2 text-indigo-600 underline" onClick={() => setHTML(null)}>Close signed agreement</button><iframe title="Preserved signed agreement" sandbox="" referrerPolicy="no-referrer" srcDoc={html} className="h-[65vh] w-full rounded-lg border bg-white" /></>
      : <button disabled={busy} className="text-indigo-600 underline disabled:opacity-50" onClick={show}>{busy ? "Loading…" : "View preserved signed agreement"}</button>}
    {error && <p role="alert" className="mt-2 text-rose-700">{error}</p>}
  </div>
}

export function TermsAcceptances({ merchantId }: { merchantId: string }) {
  const [records, setRecords] = useState<TermsAcceptance[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    let cancelled = false
    loadTermsAcceptances(merchantId).then(({ acceptances }) => {
      if (!cancelled) { setRecords(acceptances); setError(null) }
    }).catch((err) => { if (!cancelled) setError(err instanceof Error ? err.message : "Unable to load signatures") })
    return () => { cancelled = true }
  }, [merchantId, retry])

  return <section className="mx-4 mb-4 rounded-xl border border-slate-200 p-4">
    <h4 className="font-bold text-sm text-slate-900">Terms acceptance &amp; signature history</h4>
    {error ? <p role="alert" className="mt-2 text-sm text-rose-700">{error} <button onClick={() => setRetry(retry + 1)} className="underline">Retry</button></p>
      : records === null ? <p className="mt-2 text-sm text-slate-500">Loading signatures…</p>
      : !records.length ? <p className="mt-2 text-sm text-slate-500">The merchant has not accepted the terms.</p>
      : records.map((record, index) => <details key={`${record.document_version || "legacy"}-${index}`} open={index === 0} className="mt-3 rounded-lg bg-slate-50 p-3 text-sm">
        <summary className="cursor-pointer font-semibold">{record.signature_name || "Legacy checkbox acceptance (no typed signature)"} · {record.accepted_at ? new Date(record.accepted_at).toLocaleString() : "Date unavailable"}</summary>
        <dl className="mt-3 grid gap-2 break-words sm:grid-cols-2">
          <div><dt className="text-xs text-slate-500">Document</dt><dd>{record.document_title || "Original terms"}</dd></div>
          <div><dt className="text-xs text-slate-500">Account</dt><dd>{record.accepted_by_user_id || "Unavailable"}</dd></div>
          <div><dt className="text-xs text-slate-500">Version</dt><dd className="break-all font-mono text-xs">{record.document_version || "Legacy"}</dd></div>
          <div><dt className="text-xs text-slate-500">Recorded time (UTC)</dt><dd>{record.accepted_at ? new Date(record.accepted_at).toISOString() : "Unavailable"}</dd></div>
          {record.document_sha256 && <div className="sm:col-span-2"><dt className="text-xs text-slate-500">Document SHA-256</dt><dd className="break-all font-mono text-xs">{record.document_sha256}</dd></div>}
        </dl>
        {record.signed_snapshot_version && record.document_version && <SignedAgreement merchantId={merchantId} version={record.document_version} />}
      </details>)}
  </section>
}
