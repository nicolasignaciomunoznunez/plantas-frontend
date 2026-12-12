import { useState } from 'react';

// Campo de los formularios de acceso. Las contraseñas tienen botón Mostrar/Ocultar.
// `accion` va a la derecha de la etiqueta (por ejemplo, "¿La olvidaste?").
export default function CampoAuth({ id, etiqueta, accion, type = 'text', ...inputProps }) {
  const [visible, setVisible] = useState(false);
  const esClave = type === 'password';

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-[13px] font-semibold text-secondary-700">{etiqueta}</label>
        {accion}
      </div>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={esClave && visible ? 'text' : type}
          {...inputProps}
          className={`input ${esClave ? 'pr-20' : ''}`}
        />
        {esClave && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            aria-pressed={visible}
            className="absolute inset-y-0 right-0 px-3 text-[13px] font-semibold text-primary-700 hover:text-primary-800"
          >
            {visible ? 'Ocultar' : 'Mostrar'}
          </button>
        )}
      </div>
    </div>
  );
}
