export type MemberId = 'diego' | 'smoke' | 'saracho' | 'jota';

export interface WiplashMember {
  id: MemberId;
  name: string;
  fullName: string;
  role: string;
  image: string;
  objectPosition: string;
  accent: string;
  accentSoft: string;
  city: string;
  tamalesMessages: string[];
  luckyMessages: string[];
  quote: string;
}

export interface SliceItem {
  index: number;
  memberId: MemberId;
  isTamales: boolean;
  message: string;
  editionLabel: string;
  cutAt?: string;
}

export interface CollectionEntry {
  id: string;
  memberId: MemberId;
  sliceNumber: number;
  isTamales: boolean;
  message: string;
  editionLabel: string;
  timestamp: string;
}

export const WIPLASH_MEMBERS: WiplashMember[] = [
  {
    id: 'diego',
    name: 'Diego',
    fullName: 'Diego Moguel',
    role: 'Guitarra',
    image: '/assets/aistudio/d24e5189-ed61-4f41-a8e0-974e14780963_0308f409.jpeg',
    objectPosition: 'center 18%',
    accent: '#63b38d',
    accentSoft: 'rgba(99, 179, 141, 0.16)',
    city: 'Guitarrista',
    tamalesMessages: [
      'Mientras Diego afina la acústica, te acaba de tocar el muñequito: ¡pon los tamales de dulce!',
      'Acorde mayor de Día de Reyes: te salió Diego con todo y la deuda oficial del Día de la Candelaria.',
    ],
    luckyMessages: [
      'Diego tocó un riff de buena suerte en tu pedazo. Hoy comes rosca con costra extra y cero tamales.',
      '¡Serenata de Reyes! Este pedazo viene con pura buena vibra y sin muñeco escondido.',
    ],
    quote: '“La costra de azúcar es el solo de guitarra de toda buena rosca.”',
  },
  {
    id: 'smoke',
    name: 'Smoke',
    fullName: 'Rodrigo “Smoke” Cantú',
    role: 'Batería',
    image: '/assets/aistudio/685038a6-fcbb-4d11-91d4-36170e822d43_9fc4a3a3.jpeg',
    objectPosition: 'center 20%',
    accent: '#6fa4e8',
    accentSoft: 'rgba(111, 164, 232, 0.16)',
    city: 'Baterista',
    tamalesMessages: [
      '¡Redoble de tambores! Smoke salió en tu rebanada y marcó el ritmo: te tocan los tamales el 2.',
      'Chispazo nocturno y baquetas listas: oficialmente eres el anfitrión de la tamaliza este año.',
    ],
    luckyMessages: [
      'Smoke guardó el compás a tu favor: te llevas la parte con más ate verde y te libras de los tamales.',
      '¡Pulso perfecto! Partiste el pedazo exacto donde no había deuda, solo pura fiesta de Reyes.',
    ],
    quote: '“Si vas a partir rosca a medianoche, que sea con música y buena compañía.”',
  },
  {
    id: 'saracho',
    name: 'Saracho',
    fullName: 'Roberto Saracho',
    role: 'Batería · Wiplash',
    image: '/assets/aistudio/9c586cc4-58a5-4591-b985-b58b948af2d1_0595e18e.jpeg',
    objectPosition: 'center 16%',
    accent: '#e05c6a',
    accentSoft: 'rgba(224, 92, 106, 0.16)',
    city: 'Wiplash',
    tamalesMessages: [
      '¡Sorpresa de Saracho! Llegó con sandía en mano para avisarte que este 2 de febrero invitas los tamales.',
      'Sonrisa de Reyes y muñeco encontrado: Saracho confirma oficialmente que te toca la olla grande.',
    ],
    luckyMessages: [
      '¡Pura buena onda con Saracho! Hoy te salvas de pagar tamales y te toca la rebanada más grande.',
      'Bendición de Día de Reyes: ni sandía ni tamales pendientes, solo pan dulce y chocolate caliente.',
    ],
    quote: '“Si no hay ate verde suficiente, siempre puedes traer una buena sandía.”',
  },
  {
    id: 'jota',
    name: 'Jota',
    fullName: 'JJ Moore',
    role: 'Voz principal',
    image: '/assets/aistudio/9c8b9dd3-d4ae-4dee-97c0-211b2b555dd2_cf518a35.jpeg',
    objectPosition: 'center 22%',
    accent: '#e8ae48',
    accentSoft: 'rgba(232, 174, 72, 0.16)',
    city: 'Vocalista',
    tamalesMessages: [
      'Te salió Jota en la rosca… ve preparando la olla de tamales y el coro para el 2 de febrero.',
      '¡Directo del bosque con pala y todo! Jota dice que este año te tocan los tamales verdes y de rajas.',
    ],
    luckyMessages: [
      'Jota te dio bendición de vocalista: te salvas de pagar tamales y te ganas doble taza de chocolate.',
      '¡Voz principal de la noche! Disfruta tu rebanada con higo sin deber ni un solo atole.',
    ],
    quote: '“El que parte la rosca con sentimiento nunca se queda sin chocolate caliente.”',
  },
];

export const MEMBER_MAP: Record<MemberId, WiplashMember> = WIPLASH_MEMBERS.reduce(
  (acc, member) => {
    acc[member.id] = member;
    return acc;
  },
  {} as Record<MemberId, WiplashMember>
);

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Generates an 8-slice Rosca where every single slice reveals a Wiplash member:
 * each of the 4 members appears twice — once as "Edición Muñequito"
 * and once as "Suerte de Reyes" — shuffled across the platter.
 */
export function createFreshRoscaSlices(): SliceItem[] {
  const pool: Omit<SliceItem, 'index'>[] = [];

  for (const member of WIPLASH_MEMBERS) {
    const tamalMsg =
      member.tamalesMessages[Math.floor(Math.random() * member.tamalesMessages.length)];
    const luckyMsg =
      member.luckyMessages[Math.floor(Math.random() * member.luckyMessages.length)];

    pool.push({
      memberId: member.id,
      isTamales: true,
      message: tamalMsg,
      editionLabel: 'Edición Muñequito',
    });
    pool.push({
      memberId: member.id,
      isTamales: false,
      message: luckyMsg,
      editionLabel: 'Suerte de Reyes',
    });
  }

  return shuffle(pool).map((item, index) => ({
    ...item,
    index,
  }));
}
