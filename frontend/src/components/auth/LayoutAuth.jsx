// Estructura de las pantallas de acceso: panel oscuro de marca a la izquierda (escritorio),
// igual que el menú del panel, y el formulario a la derecha. En móvil, solo la marca arriba.

const PUNTOS = [
  'Reporta una falla desde el celular, con fotos',
  'Sigue los mantenimientos programados y atrasados',
  'Descarga el reporte PDF de cada trabajo',
];

const Marca = ({ clara = false }) => (
  <div className="flex items-center gap-2.5">
    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600">
      <svg aria-hidden="true" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z" />
      </svg>
    </span>
    <span className={`font-heading text-lg font-bold ${clara ? 'text-white' : 'text-secondary-900'}`}>InfraExpert</span>
  </div>
);

export default function LayoutAuth({ children }) {
  return (
    <div className="flex min-h-screen bg-secondary-50">
      <aside className="hidden lg:flex lg:w-[480px] xl:w-[560px] flex-shrink-0 flex-col bg-secondary-900 px-12 py-12 text-secondary-200">
        <Marca clara />
        <div className="my-auto">
          <p className="font-heading text-3xl font-semibold leading-tight text-white">
            Incidencias, mantenimientos y reportes de tus plantas de agua, en un solo lugar.
          </p>
          <ul className="mt-8 space-y-3 text-[15px]">
            {PUNTOS.map((punto) => (
              <li key={punto} className="flex gap-3">
                <svg aria-hidden="true" className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                {punto}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-[13px] text-secondary-400">© {new Date().getFullYear()} InfraExpert</p>
      </aside>

      <main className="flex flex-1 flex-col px-5 py-8 sm:px-8">
        <div className="lg:hidden"><Marca /></div>
        <div className="my-auto w-full max-w-sm self-center py-8">{children}</div>
        <p className="text-center text-xs text-secondary-500 lg:hidden">© {new Date().getFullYear()} InfraExpert</p>
      </main>
    </div>
  );
}
