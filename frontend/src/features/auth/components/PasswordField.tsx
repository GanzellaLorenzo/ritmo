import { useState } from "react";
import eye from "../../../assets/design/eye.svg";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  disabled: boolean;
  autoComplete?: string;
  minLength?: number;
  hint?: string;
  confirmation?: boolean;
};

export function PasswordField({
  label, value, onChange, placeholder, disabled, autoComplete, minLength, hint, confirmation,
}: Props) {
  const [show, setShow] = useState(false);
  return (
    <label className="flex flex-col gap-2 text-sm leading-5 font-medium [&_input]:h-12 [&_input]:w-full [&_input]:rounded-xl [&_input]:border [&_input]:border-[#27272a] [&_input]:bg-[#0f0f12] [&_input]:px-4 [&_input]:text-base [&_input]:leading-6 [&_input]:text-[#f4f4f5] [&_input]:outline-none [&_input::placeholder]:text-[#71717a] [&_input:focus]:border-2 [&_input:focus]:border-[#a3e635] [&_input:focus]:pl-[15px] [&_span_input]:pr-12 [&_small]:text-xs [&_small]:leading-4 [&_small]:font-normal [&_small]:text-[#a1a1aa]">
      {label}
      <span className="relative block">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          minLength={minLength}
          required
          disabled={disabled}
        />
        <button
          type="button"
          className="absolute top-1/2 right-[14px] flex -translate-y-1/2 items-center border-0 bg-transparent p-0"
          aria-label={show ? (confirmation ? "Ocultar confirmação" : "Ocultar senha") : (confirmation ? "Mostrar confirmação" : "Mostrar senha")}
          onClick={() => setShow(!show)}
        >
          <img src={eye} width="20" height="20" alt="" />
        </button>
      </span>
      {hint && <small>{hint}</small>}
    </label>
  );
}
