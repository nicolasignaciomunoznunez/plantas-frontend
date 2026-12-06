// Campo de texto de los formularios de acceso, con etiqueta e icono a la derecha
const ICONOS = {
  usuario: <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />,
  email: (
    <>
      <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
      <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
    </>
  ),
  candado: <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
};

export default function CampoAuth({ id, etiqueta, icono, placeholder, ...inputProps }) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium text-secondary-700">
        {etiqueta}
      </label>
      <div className="relative">
        <input
          id={id}
          name={id}
          {...inputProps}
          className="block w-full px-4 py-3 border border-secondary-300 rounded-xl placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 bg-white"
          placeholder={placeholder}
        />
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
          <svg className="h-5 w-5 text-secondary-500" fill="currentColor" viewBox="0 0 20 20">
            {ICONOS[icono]}
          </svg>
        </div>
      </div>
    </div>
  );
}
