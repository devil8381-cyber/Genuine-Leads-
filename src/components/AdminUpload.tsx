'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle2 } from 'lucide-react'

export default function AdminUpload() {
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [result, setResult] = useState<any>(null)

  const handleUpload = async () => {
    if (!file) return
    setUploading(true)
    setResult(null)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/leads/upload', { method: 'POST', body: formData })
      const data = await res.json()
      setResult(data)
      if (data.created > 0) toast.success(`${data.created} leads imported!`)
      if (data.errors > 0) toast.warning(`${data.errors} rows had errors`)
    } catch (e) { toast.error('Upload failed') }
    finally { setUploading(false); setFile(null) }
  }

  return (
    <div className="p-6 space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Upload Lead Data</h2>
        <p className="text-slate-500 text-sm mt-1">Import leads from a CSV file</p>
      </div>

      <Card className="border-slate-200">
        <CardContent className="p-6">
          <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center hover:border-teal-400 transition-colors">
            <FileSpreadsheet className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600 font-medium mb-1">Drop your CSV file here or click to browse</p>
            <p className="text-xs text-slate-400 mb-4">Supports columns: firstName, lastName, phone, email, city, state, caseType, claimNumber, etc.</p>
            <input
              type="file"
              accept=".csv,.txt"
              onChange={e => setFile(e.target.files?.[0] || null)}
              className="block mx-auto text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"
            />
            {file && (
              <div className="mt-4 flex items-center justify-center gap-3">
                <span className="text-sm text-slate-600">{file.name} ({(file.size / 1024).toFixed(1)} KB)</span>
                <Button className="bg-teal-600 hover:bg-teal-700 text-white" onClick={handleUpload} disabled={uploading}>
                  <Upload className="w-4 h-4 mr-2" /> {uploading ? 'Uploading...' : 'Upload' }
                </Button>
              </div>
            )}
          </div>

          {result && (
            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="flex items-center gap-2 p-3 bg-emerald-50 rounded-lg">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <div><p className="text-lg font-bold text-emerald-700">{result.created}</p><p className="text-xs text-emerald-600">Created</p></div>
              </div>
              <div className="flex items-center gap-2 p-3 bg-red-50 rounded-lg">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <div><p className="text-lg font-bold text-red-700">{result.errors}</p><p className="text-xs text-red-600">Errors</p></div>
              </div>
              <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg">
                <FileSpreadsheet className="w-5 h-5 text-slate-600" />
                <div><p className="text-lg font-bold text-slate-700">{result.total}</p><p className="text-xs text-slate-600">Total Rows</p></div>
              </div>
            </div>
          )}

          <div className="mt-6 p-4 bg-slate-50 rounded-lg">
            <h4 className="text-sm font-semibold text-slate-700 mb-2">Supported CSV Columns</h4>
            <div className="flex flex-wrap gap-1.5">
              {['firstName', 'lastName', 'phone', 'email', 'address', 'city', 'state', 'zipCode', 'caseType', 'claimNumber', 'dateOfIncident', 'claimAmount', 'attorneyName', 'insuranceCarrier', 'policyNumber', 'dateOfBirth', 'ssnLast4', 'notes'].map(col => (
                <span key={col} className="text-[10px] font-mono bg-white border border-slate-200 rounded px-1.5 py-0.5 text-slate-600">{col}</span>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}