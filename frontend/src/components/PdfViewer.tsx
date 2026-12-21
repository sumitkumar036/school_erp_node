import { useState, MouseEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Document, Page, pdfjs } from 'react-pdf';
import { useTranslation } from 'react-i18next';
import { api } from '../api/client';
import { useGet, useScopedKey } from '../hooks/useGet';
import { usePdf } from '../hooks/usePdf';
import { useApp } from '../store';
pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

interface Note { _id: string; page: number; x: number; y: number; text: string }
export default function PdfViewer({ id }: { id: string }) {
  const { t } = useTranslation();
  const role = useApp(s => s.auth.session!.role);
  const pdf = usePdf(id);
  const path = `/documents/${id}/annotations`;
  const notes = useGet<Note[]>(path);
  const key = useScopedKey(path), qc = useQueryClient();
  const [page, setPage] = useState(1), [pages, setPages] = useState(0);
  const [pin, setPin] = useState<{ x: number; y: number } | null>(null), [text, setText] = useState('');
  const save = useMutation({
    mutationFn: () => api(path, { ...pin, page, text }),
    onSuccess: () => { setPin(null); setText(''); qc.invalidateQueries({ queryKey: key }); }
  });
  const place = (e: MouseEvent<HTMLDivElement>) => {
    if (role !== 'TEACHER' && role !== 'STUDENT') return;
    const b = e.currentTarget.getBoundingClientRect();
    setPin({ x: (e.clientX - b.left) / b.width, y: (e.clientY - b.top) / b.height });
  };
  if (pdf.error) return <p role="alert">{pdf.error.message}</p>;
  if (!pdf.data) return <p>{t('loading')}</p>;
  const here = notes.data?.filter(n => n.page === page) ?? [];
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <button className="btn" disabled={page <= 1} onClick={() => { setPage(page - 1); setPin(null); }}>‹</button>
        <span>{page} / {pages}</span>
        <button className="btn" disabled={page >= pages} onClick={() => { setPage(page + 1); setPin(null); }}>›</button>
      </div>
      <Document file={pdf.data} onLoadSuccess={d => setPages(d.numPages)}>
        <div className="relative inline-block" onClick={place}>
          <Page pageNumber={page} width={Math.min(700, window.innerWidth - 32)} renderTextLayer={false} renderAnnotationLayer={false} />
          {[...here, ...(pin ? [{ ...pin, _id: 'new', text: '' }] : [])].map((n, i) => (
            <span key={n._id} title={n.text} className="absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400 text-center text-xs text-black"
              style={{ left: `${n.x * 100}%`, top: `${n.y * 100}%` }}>{i + 1}</span>
          ))}
        </div>
      </Document>
      {pin && <form className="flex gap-2" onSubmit={e => { e.preventDefault(); save.mutate(); }}>
        <input className="flex-1" required value={text} onChange={e => setText(e.target.value)} placeholder={t('comment')} />
        <button className="btn" disabled={save.isPending}>{t('save')}</button>
      </form>}
      {save.error && <p role="alert">{save.error.message}</p>}
      <ol className="list-decimal pl-5">{here.map(n => <li key={n._id}>{n.text}</li>)}</ol>
    </div>
  );
}
