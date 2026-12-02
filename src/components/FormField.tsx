import { cloneElement, isValidElement, useId, type ReactNode } from 'react';

export function FormField({ label, children, dark = false }: { label: string; children: ReactNode; dark?: boolean }) {
  const generatedId = useId();
  const input = isValidElement<{ id?: string }>(children) ? children : null;
  const isControl = input && typeof input.type === 'string' && ['input', 'select', 'textarea'].includes(input.type);
  const id = input?.props.id ?? generatedId;
  return (
    <div>
      {isControl ? <label htmlFor={id} className={`mb-1.5 block text-[10px] font-bold uppercase tracking-wider ${dark ? 'text-gray-300' : 'text-gray-600'}`}>{label}</label>
        : <p className={`mb-1.5 text-[10px] font-bold uppercase tracking-wider ${dark ? 'text-gray-300' : 'text-gray-600'}`}>{label}</p>}
      {isControl && input ? cloneElement(input, { id }) : children}
    </div>
  );
}