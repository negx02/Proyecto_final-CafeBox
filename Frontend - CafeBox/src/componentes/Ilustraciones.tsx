const PALETA_POR_ORIGEN: Record<string, { claro: string; oscuro: string; grano: string }> = {
  chiapas: { claro: '#F4EDE4', oscuro: '#C4AE9B', grano: '#5C4533' },
  oaxaca: { claro: '#FDF6E7', oscuro: '#F3D79A', grano: '#8A5B10' },
  veracruz: { claro: '#EFF6EE', oscuro: '#BBD8B7', grano: '#2F6B2A' },
  temporada: { claro: '#FCF0EE', oscuro: '#EFBDB5', grano: '#8A3122' },
};

const PALETA_POR_OMISION = { claro: '#F7F3EF', oscuro: '#DCCEC1', grano: '#73573F' };

function paletaDe(texto: string) {
  const normalizado = texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
  const encontrada = Object.keys(PALETA_POR_ORIGEN).find((clave) => normalizado.includes(clave));
  return encontrada ? PALETA_POR_ORIGEN[encontrada] : PALETA_POR_OMISION;
}

function Grano({
  x,
  y,
  giro,
  escala = 1,
  color,
  opacidad = 1,
}: {
  x: number;
  y: number;
  giro: number;
  escala?: number;
  color: string;
  opacidad?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${escala})`} opacity={opacidad}>
      <ellipse rx="11" ry="16" fill={color} />
      <path
        d="M0 -14c-5 5-5 23 0 28"
        fill="none"
        stroke="#FBF7F2"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.55"
      />
    </g>
  );
}

export function IlustracionPortada({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 480 320"
      className={className}
      role="img"
      aria-label="Una taza de café recién servida, con granos alrededor"
    >
      <defs>
        <linearGradient id="fondoPortada" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FBF7F2" />
          <stop offset="1" stopColor="#EBE2D9" />
        </linearGradient>
        <linearGradient id="cuerpoTaza" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#73573F" />
          <stop offset="1" stopColor="#45342A" />
        </linearGradient>
      </defs>

      <rect width="480" height="320" rx="28" fill="url(#fondoPortada)" />
      <circle cx="384" cy="78" r="52" fill="#FAE9C4" opacity="0.75" />
      <circle cx="384" cy="78" r="34" fill="#F3D79A" opacity="0.6" />

      <Grano x={70} y={72} giro={-28} escala={1.1} color="#C4AE9B" opacidad={0.75} />
      <Grano x={118} y={118} giro={34} escala={0.8} color="#DCCEC1" opacidad={0.8} />
      <Grano x={420} y={200} giro={18} escala={0.9} color="#C4AE9B" opacidad={0.7} />

      <g stroke="#C4AE9B" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.85">
        <path d="M212 150c-11-15 11-24 0-39" />
        <path d="M240 142c-12-17 12-27 0-43" />
        <path d="M268 150c-11-15 11-24 0-39" />
      </g>

      <ellipse cx="240" cy="256" rx="104" ry="17" fill="#DCCEC1" />
      <ellipse cx="240" cy="252" rx="86" ry="13" fill="#EBE2D9" />

      <path
        d="M318 198h12a24 24 0 0 1 0 48h-10"
        fill="none"
        stroke="#5C4533"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path d="M166 184h148l-12 48a62 62 0 0 1-124 0z" fill="url(#cuerpoTaza)" />
      <ellipse cx="240" cy="184" rx="74" ry="15" fill="#2B1D16" />
      <ellipse cx="240" cy="184" rx="64" ry="11" fill="#45342A" />
      <path
        d="M196 228a46 46 0 0 0 24 26"
        fill="none"
        stroke="#FBF7F2"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.18"
      />

      <Grano x={146} y={262} giro={62} escala={0.95} color="#5C4533" />
      <Grano x={178} y={278} giro={-18} escala={0.8} color="#73573F" />
      <Grano x={332} y={268} giro={24} escala={0.9} color="#5C4533" />
    </svg>
  );
}

export function ArteDeOrigen({
  nombre,
  className = '',
}: {
  nombre: string;
  className?: string;
}) {
  const paleta = paletaDe(nombre);
  const id = `arte-${nombre.replace(/[^a-zA-Z0-9]/g, '')}`;

  return (
    <svg
      viewBox="0 0 160 110"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={paleta.claro} />
          <stop offset="1" stopColor={paleta.oscuro} />
        </linearGradient>
      </defs>
      <rect width="160" height="110" rx="16" fill={`url(#${id})`} />
      <Grano x={52} y={58} giro={-24} escala={1.25} color={paleta.grano} opacidad={0.9} />
      <Grano x={88} y={44} giro={28} escala={0.95} color={paleta.grano} opacidad={0.7} />
      <Grano x={104} y={76} giro={-8} escala={0.75} color={paleta.grano} opacidad={0.5} />
    </svg>
  );
}

export function BandaDeGranos({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 40" className={className} aria-hidden="true" focusable="false">
      <g>
        <Grano x={40} y={20} giro={-24} escala={0.55} color="#C4AE9B" opacidad={0.7} />
        <Grano x={120} y={22} giro={18} escala={0.45} color="#DCCEC1" opacidad={0.8} />
        <Grano x={200} y={18} giro={-6} escala={0.5} color="#C4AE9B" opacidad={0.6} />
        <Grano x={280} y={22} giro={32} escala={0.45} color="#DCCEC1" opacidad={0.8} />
        <Grano x={360} y={19} giro={-16} escala={0.55} color="#C4AE9B" opacidad={0.65} />
        <Grano x={440} y={22} giro={10} escala={0.45} color="#DCCEC1" opacidad={0.8} />
      </g>
    </svg>
  );
}
