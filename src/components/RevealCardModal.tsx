import { useEffect, useState } from 'react';
import { X, Share2, Check, Crown, Sparkles } from 'lucide-react';
import { MEMBER_MAP, type SliceItem } from '../data/members';

interface RevealCardModalProps {
  slice: SliceItem | null;
  onClose: () => void;
  onCutAnother: () => void;
  hasRemainingSlices: boolean;
}

export function RevealCardModal({
  slice,
  onClose,
  onCutAnother,
  hasRemainingSlices,
}: RevealCardModalProps) {
  const [copied, setCopied] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setCopied(false);
    setImgError(false);
  }, [slice?.index, slice?.memberId]);

  useEffect(() => {
    if (!slice) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [slice, onClose]);

  if (!slice) return null;
  const member = MEMBER_MAP[slice.memberId];

  const handleShare = async () => {
    const verdict = slice.isTamales
      ? '¡Me tocaron los tamales el 2 de febrero!'
      : '¡Me salvé de los tamales este año!';
    const shareText = `Partí la Wiplash Rosca Virtual y me salió ${member.name} (${member.role}). ${verdict}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Wiplash Rosca Virtual',
          text: shareText,
        });
        return;
      }
    } catch {
      // Fallback to clipboard copy if share sheet dismissed
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-[#0d0810]/82 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reveal-member-title"
      onClick={onClose}
    >
      {/* Subtle rotating golden starburst halo behind the card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <svg
          viewBox="0 0 400 400"
          className="animate-halo-spin h-[620px] w-[620px] opacity-25"
        >
          {Array.from({ length: 16 }).map((_, i) => (
            <line
              key={i}
              x1="200"
              y1="200"
              x2="200"
              y2="12"
              stroke={slice.isTamales ? '#e8ae48' : member.accent}
              strokeWidth={i % 2 === 0 ? '2' : '0.8'}
              strokeLinecap="round"
              transform={`rotate(${(i * 360) / 16} 200 200)`}
            />
          ))}
        </svg>
      </div>

      {/* Main keepsake card */}
      <div
        className="animate-reveal-card relative w-full max-w-[440px] overflow-hidden rounded-2xl border border-[#e8ae48]/40 bg-[#1e1524] shadow-[0_32px_72px_rgba(0,0,0,0.75)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar tarjeta"
          className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-[#161019]/75 text-[#f5ede0] backdrop-blur-sm transition-colors hover:bg-[#e8ae48] hover:text-[#161019] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8ae48]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Member portrait frame */}
        <div className="relative h-[300px] w-full overflow-hidden bg-[#161019]">
          {!imgError ? (
            <img
              src={member.image}
              alt={`Foto de ${member.name}, ${member.role} de Wiplash`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              style={{ objectPosition: member.objectPosition }}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[#23192b] text-[#f6cf7f]">
              <Crown className="mb-2 h-10 w-10 opacity-70" />
              <span className="font-display text-xl">{member.name}</span>
            </div>
          )}

          {/* Measured scrim for legible bottom caption */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#1e1524] via-[#1e1524]/65 to-transparent"
          />

          <div className="absolute inset-x-6 bottom-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[#f6cf7f]">
              {slice.isTamales ? (
                <Crown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{slice.editionLabel}</span>
              <span aria-hidden="true" className="text-[#c2b2a3]">·</span>
              <span className="text-[#d9cbbd] tabular-nums">Rebanada {slice.index + 1}</span>
            </div>
            <h2
              id="reveal-member-title"
              className="font-display mt-1 text-3xl font-semibold tracking-tight text-[#fff8ee]"
            >
              {member.name}
            </h2>
          </div>
        </div>

        {/* Card copy */}
        <div className="px-6 pb-6 pt-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#c2b2a3]">
            <span>{member.role}</span>
            <span aria-hidden="true">·</span>
            <span className={slice.isTamales ? 'font-semibold text-[#f6cf7f]' : 'font-semibold text-[#79d1a7]'}>
              {slice.isTamales ? 'Te tocan los tamales' : 'Te salvas de los tamales'}
            </span>
          </div>

          <p className="mt-4 text-[15px] leading-relaxed text-[#f1e6d8]">
            {slice.message}
          </p>

          <p className="mt-3 border-t border-[#36293d] pt-3 font-display text-sm italic text-[#d8c8b6]">
            {member.quote}
          </p>

          {/* Actions */}
          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={hasRemainingSlices ? onCutAnother : onClose}
              className="flex-1 rounded-lg bg-[#e8ae48] px-4 py-2.5 text-sm font-semibold text-[#161019] transition-colors hover:bg-[#f6cf7f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8ae48] whitespace-nowrap shrink-0"
            >
              {hasRemainingSlices ? 'Seguir partiendo' : 'Cerrar recuerdo'}
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="flex items-center justify-center gap-2 rounded-lg border border-[#3d2f45] bg-transparent px-4 py-2.5 text-sm font-medium text-[#f5ede0] transition-colors hover:border-[#e8ae48]/60 hover:text-[#f6cf7f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8ae48] whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[#79d1a7]" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4" />
                  <span>Compartir</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
