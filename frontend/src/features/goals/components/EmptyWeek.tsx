import plusDark from "../../../assets/goals/plus-dark.svg";
import { EmptyIllustration } from "./EmptyIllustration";

const primary =
  "flex h-11 items-center justify-center gap-2 rounded-xl bg-[#a3e635] px-4 text-sm font-medium text-[#09090b] disabled:opacity-50";

export function EmptyWeek({
  online,
  onCreate,
}: {
  online: boolean;
  onCreate: () => void;
}) {
  return (
    <section className="mx-auto flex max-w-[480px] flex-col items-center gap-6 pt-24 text-center">
      <EmptyIllustration />
      <div>
        <h2 className="text-xl leading-7 font-semibold">
          Sua semana começa aqui
        </h2>
        <p className="mt-2 leading-6 text-[#a1a1aa]">
          Cadastre uma atividade que te faz bem e quantas vezes por semana você
          quer fazer.
        </p>
      </div>
      <button className={primary} onClick={onCreate} disabled={!online}>
        <img src={plusDark} alt="" width="16" height="16" />
        Cadastrar primeira meta
      </button>
    </section>
  );
}
