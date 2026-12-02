import { request } from "./client"

export interface TermsDocument {
  version: string; title: string; sha256: string; page_count: number; published_at: string | null; format: "pdf" | "html"
}
export interface TermsPage { image: string; text: string; page: number }
export interface TermsHTML { html: string; rendered_sha256: string }
export interface TermsAcceptance {
  accepted: boolean; signature_name?: string; accepted_at?: string; accepted_by_user_id?: string;
  document_version?: string; document_sha256?: string; document_title?: string; accepted_from_ip?: string
  signed_snapshot_version?: string; signed_sha256?: string; agreement_id?: string
}
export interface TermsDirectory { current: TermsDocument; versions: TermsDocument[]; original: TermsDocument }

export const loadTerms = (offset = 0) => request<TermsDirectory>("/admin/merchant-terms", { query: { offset } })
export const publishTerms = (body: { title: string; expected_version: string; pdf_base64?: string; html_source?: string }) =>
  request<TermsDocument>("/admin/merchant-terms", { method: "POST", body })
export const loadTermsPage = (version: string, page: number) =>
  request<TermsPage>(`/admin/merchant-terms/${encodeURIComponent(version)}/pages/${page}`)
export const loadTermsAcceptances = (merchantId: string) =>
  request<{ acceptances: TermsAcceptance[] }>(`/admin/merchant-terms/acceptances/${encodeURIComponent(merchantId)}`)

export const previewTermsHTML = (html_source: string) =>
  request<TermsHTML>("/admin/merchant-terms/preview", { method: "POST", body: { html_source } })
export const loadTermsHTML = (version: string) =>
  request<TermsHTML>(`/admin/merchant-terms/${encodeURIComponent(version)}/html`)
export const loadTermsVariables = () =>
  request<{ variables: Record<string, string> }>("/admin/merchant-terms/variables")
export const loadAcceptedTermsHTML = (merchantId: string, version: string) =>
  request<TermsHTML>(`/admin/merchant-terms/acceptances/${encodeURIComponent(merchantId)}/${encodeURIComponent(version)}/html`)
