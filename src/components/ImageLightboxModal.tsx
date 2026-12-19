import React from 'react';
import { X, Download, Maximize2 } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

interface ImageLightboxModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ImageLightboxModal: React.FC<ImageLightboxModalProps> = ({ isOpen, onClose }) => {
  const { personal } = usePortfolio();

  if (!isOpen) return null;

  const handleDownload = () => {
    if (!personal.avatarUrl) return;
    const link = document.createElement('a');
    link.href = personal.avatarUrl;
    link.download = `oakimul-sami-portrait.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Portrait Viewer"
    >
      <div
        className="relative max-w-2xl w-full bg-[var(--background)] text-[var(--foreground)] border border-[var(--line)] rounded-[1.75rem] shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--line)] bg-[var(--surface)]">
          <div className="flex items-center gap-2">
            <Maximize2 className="w-4 h-4" style={{ color: 'var(--dinfo-accent)' }} />
            <h3 className="text-sm font-semibold">{personal.name} — Portrait</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center border border-[var(--line)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
            aria-label="Close viewer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative p-6 flex flex-col items-center justify-center bg-[var(--story-bg)] min-h-[340px] sm:min-h-[420px]">
          {personal.avatarUrl ? (
            <div className="relative max-w-md w-full">
              <img
                src={personal.avatarUrl}
                alt={personal.name}
                className="w-full h-auto max-h-[65vh] object-contain mx-auto"
              />
            </div>
          ) : (
            <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-2xl border border-dashed border-[var(--line)] bg-[var(--background)] flex flex-col items-center justify-center text-center p-6 space-y-4">
              <div className="w-20 h-20 rounded-full bg-[var(--surface)] border border-[var(--line)] flex items-center justify-center font-bold text-2xl">
                {personal.initials || 'OS'}
              </div>
              <div className="space-y-1">
                <h4 className="font-semibold text-base">{personal.name}</h4>
                <p className="text-xs opacity-65">{personal.university} · CSE</p>
              </div>
            </div>
          )}

          <div className="mt-5 text-center space-y-1">
            <h4 className="text-base font-bold">{personal.name}</h4>
            <p className="text-xs font-mono" style={{ color: 'var(--dinfo-accent)' }}>
              {personal.headline}
            </p>
            <p className="text-xs opacity-65">
              {personal.university} · {personal.department} · {personal.location}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between px-5 py-3 border-t border-[var(--line)] bg-[var(--surface)] text-xs">
          <span className="opacity-65 font-mono text-[11px]">Portrait Showcase</span>
          <div className="flex items-center gap-2">
            {personal.avatarUrl && (
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full font-semibold transition-opacity hover:opacity-90 cursor-pointer"
                style={{
                  background: 'var(--btn-bg)',
                  color: 'var(--btn-fg)',
                }}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
