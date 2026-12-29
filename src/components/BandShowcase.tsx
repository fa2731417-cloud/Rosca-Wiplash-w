import { MEMBER_MAP, WIPLASH_MEMBERS, type CollectionEntry, type MemberId } from '../data/members';
import { Trash2, Lock } from 'lucide-react';

interface BandShowcaseProps {
  discoveredIds: Set<MemberId>;
  history: CollectionEntry[];
  onInspectMember: (memberId: MemberId) => void;
  onClearHistory: () => void;
}

export function BandShowcase({
  discoveredIds,
  history,
  onInspectMember,
  onClearHistory,
}: BandShowcaseProps) {
  return (
    <>
      {/* Integrantes de Wiplash */}
      <section
        id="integrantes"
        className="mx-auto w-full max-w-[1120px] px-6 py-20"
      >
        <div className="flex flex-col gap-2 border-b border-[#36293d] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#f5ede0] text-balance">
              Los cuatro de la rosca
            </h2>
            <p className="mt-1.5 text-[15px] text-[#c2b2a3]">
              Cada pedazo esconde a un integrante de Wiplash. Descúbrelos todos partiendo la rosca.
            </p>
          </div>
          <div className="text-sm text-[#f6cf7f] tabular-nums whitespace-nowrap shrink-0">
            {discoveredIds.size} de {WIPLASH_MEMBERS.length} descubiertos
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WIPLASH_MEMBERS.map((member) => {
            const isFound = discoveredIds.has(member.id);
            return (
              <button
                key={member.id}
                type="button"
                onClick={() => onInspectMember(member.id)}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#36293d] bg-[#211826]/70 text-left transition-all duration-200 hover:-translate-y-1 hover:border-[#e8ae48]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8ae48]"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#161019]">
                  <img
                    src={member.image}
                    alt={`${member.name} — ${member.role}`}
                    referrerPolicy="no-referrer"
                    style={{ objectPosition: member.objectPosition }}
                    className={`h-full w-full object-cover transition-all duration-300 ${
                      isFound
                        ? 'grayscale-0 group-hover:scale-[1.03]'
                        : 'opacity-45 brightness-75 grayscale group-hover:opacity-65'
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#211826] to-transparent"
                  />
                  {!isFound && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e8ae48]/40 bg-[#161019]/80 text-[#f6cf7f] backdrop-blur-sm">
                        <Lock className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="font-display text-xl font-semibold text-[#f5ede0]">
                      {member.name}
                    </h3>
                    <div className="mt-1 flex items-center gap-2 text-xs text-[#c2b2a3]">
                      <span>{member.role}</span>
                      <span aria-hidden="true">·</span>
                      <span className={isFound ? 'text-[#f6cf7f]' : 'text-[#a593a8]'}>
                        {isFound ? 'Encontrado' : 'Por descubrir'}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Historial de rebanadas partidas */}
      <section
        id="coleccion"
        className="mx-auto w-full max-w-[1120px] px-6 pb-24 pt-6"
      >
        <div className="flex flex-col gap-3 border-b border-[#36293d] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#f5ede0]">
              Historial de cortes
            </h2>
            <p className="mt-1 text-[15px] text-[#c2b2a3]">
              Cada pedazo que has partido queda guardado en este dispositivo.
            </p>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="flex items-center gap-2 self-start rounded-lg px-3 py-2 text-xs font-medium text-[#c2b2a3] transition-colors hover:bg-[#2a1f31] hover:text-[#f5ede0] sm:self-auto whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Limpiar historial</span>
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="py-12 text-center text-[15px] text-[#a593a8]">
            Aún no has partido ningún pedazo. Toca una rebanada arriba para revelar tu primer integrante de Wiplash.
          </div>
        ) : (
          <ul className="divide-y divide-[#36293d]/80">
            {history.slice(0, 12).map((entry) => {
              const member = MEMBER_MAP[entry.memberId];
              return (
                <li
                  key={entry.id}
                  className="flex items-center justify-between gap-4 py-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <img
                      src={member.image}
                      alt={member.name}
                      referrerPolicy="no-referrer"
                      style={{ objectPosition: member.objectPosition }}
                      className="h-12 w-12 shrink-0 rounded-full border border-[#e8ae48]/40 object-cover"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="font-display text-lg font-medium text-[#f5ede0] truncate">
                          {member.name}
                        </span>
                        <span aria-hidden="true" className="text-[#6d5975]">·</span>
                        <span className="text-xs text-[#c2b2a3] tabular-nums">
                          Rebanada {entry.sliceNumber}
                        </span>
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#a593a8]">
                        <span className={entry.isTamales ? 'text-[#f6cf7f]' : 'text-[#79d1a7]'}>
                          {entry.isTamales ? 'Te tocaron los tamales' : 'Te salvaste de los tamales'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{entry.timestamp}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onInspectMember(entry.memberId)}
                    className="rounded-lg px-3 py-1.5 text-xs font-medium text-[#f6cf7f] transition-colors hover:bg-[#e8ae48]/15 whitespace-nowrap shrink-0"
                  >
                    Ver
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
