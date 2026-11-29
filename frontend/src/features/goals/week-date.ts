export const zone = "America/Sao_Paulo";
export function dateKey(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}
function dateFromKey(key: string) {
  return new Date(`${key}T12:00:00Z`);
}
export function weekLabel() {
  const date = dateFromKey(dateKey());
  const start = new Date(date);
  start.setUTCDate(date.getUTCDate() - date.getUTCDay());
  const end = new Date(start);
  end.setUTCDate(start.getUTCDate() + 6);
  const day = (value: Date) => value.getUTCDate();
  const month = (value: Date) =>
    new Intl.DateTimeFormat("pt-BR", { month: "long", timeZone: "UTC" }).format(
      value,
    );
  return start.getUTCMonth() === end.getUTCMonth()
    ? `${day(start)} a ${day(end)} de ${month(end)}`
    : `${day(start)} de ${month(start)} a ${day(end)} de ${month(end)}`;
}
export function nextSunday() {
  const date = dateFromKey(dateKey());
  date.setUTCDate(date.getUTCDate() + 7 - date.getUTCDay());
  return new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(date);
}
export function dayLabel(key: string) {
  const today = dateFromKey(dateKey());
  const date = dateFromKey(key);
  const diff = Math.round((today.getTime() - date.getTime()) / 86400000);
  const label =
    diff === 0
      ? "Hoje"
      : diff === 1
        ? "Ontem"
        : new Intl.DateTimeFormat("pt-BR", {
            weekday: "long",
            timeZone: "UTC",
          }).format(date);
  const formatted = new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(date);
  return { label: label.charAt(0).toUpperCase() + label.slice(1), formatted };
}
