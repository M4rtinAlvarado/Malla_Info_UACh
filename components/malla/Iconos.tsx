// Íconos de trazo simple. Son decorativos: el texto al lado (o el aria-label del botón) dice lo que hacen.

interface Props {
  className?: string;
}

export const IconoCheck = ({ className }: Props) => (
  <svg className={className} width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
    <path d="M2.5 6.2 5 8.6 9.6 3.6" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconoChevron = ({ className }: Props) => (
  <svg className={className} width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
    <path d="m5 7.5 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconoCerrar = ({ className }: Props) => (
  <svg className={className} width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
    <path d="m5 5 10 10M15 5 5 15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const IconoDocumento = ({ className }: Props) => (
  <svg className={className} width="28" height="32" viewBox="0 0 28 32" aria-hidden="true">
    <path d="M5 2h12l7 7v19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" fill="var(--tinte)" stroke="var(--linea-texto)" strokeWidth="2" strokeLinejoin="round" />
    <path d="M17 2v7h7" fill="none" stroke="var(--linea-texto)" strokeWidth="2" strokeLinejoin="round" />
    <path d="M8 16h11M8 21h11M8 26h7" stroke="var(--linea-texto)" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
