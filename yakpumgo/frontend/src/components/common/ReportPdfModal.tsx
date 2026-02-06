import { X, ExternalLink, Download } from 'lucide-react';

type Props = {
  open: boolean;
  title: string;
  url: string;
  onClose: () => void;
};

export function ReportPdfModal({ open, title, url, onClose }: Props) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[1000]">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute left-1/2 top-1/2 w-[92vw] max-w-5xl -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white border-2 border-gray-200 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <div className="font-bold text-lg">{title}</div>
          <div className="flex items-center gap-2">
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-3 py-2 border-2 border-gray-200 rounded-lg text-sm font-semibold hover:bg-gray-50"
            >
              <ExternalLink className="w-4 h-4" />
              새 탭
            </a>

            <a
              href={url}
              download
              className="inline-flex items-center gap-2 px-3 py-2 mac-solid-blue text-white rounded-lg text-sm font-semibold"
            >
              <Download className="w-4 h-4" />
              다운로드
            </a>

            <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-50">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <iframe
          src={url}
          className="w-full h-[78vh]"
          title="Report PDF"
        />
      </div>
    </div>
  );
}
