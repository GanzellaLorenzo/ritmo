import google from "../../../assets/design/google.svg";

export function GoogleButton({
  onClick,
  disabled,
}: {
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#27272a] bg-[#0f0f12] text-sm font-medium text-[#f4f4f5] disabled:cursor-wait disabled:opacity-65"
      onClick={onClick}
      disabled={disabled}
    >
      <img src={google} alt="" width="18" height="18" />
      Continuar com Google
    </button>
  );
}
