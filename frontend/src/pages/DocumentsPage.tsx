import { useState } from 'react';
import { FileText } from 'lucide-react';
import { useGet } from '../hooks/useGet';
import PdfViewer from '../components/PdfViewer';
import UploadForm from '../components/UploadForm';
import { useAccess } from '../hooks/useAccess';

export default function Documents() {
  const { data, error } = useGet<{ id: string; title: string; category: string }[]>('/documents');
  const { staff } = useAccess();
  const [open, setOpen] = useState<string | null>(null);
  return <>{staff && <UploadForm />}<section className="panel space-y-3">
    {error && <p role="alert">{error.message}</p>}
    {data?.length === 0 && <p>No documents have been shared yet.</p>}
    <div className="grid gap-3 sm:grid-cols-2">{data?.map(d => <button key={d.id} onClick={() => setOpen(d.id)} className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left hover:border-teal-600 dark:border-slate-700">
      <FileText className="text-red-500" /><span><b className="block">{d.title}</b><span className="text-sm text-slate-500">{d.category.replace('_', ' ').toLowerCase()}</span></span></button>)}</div>
    {open && <PdfViewer key={open} id={open} />}
  </section></>;
}
