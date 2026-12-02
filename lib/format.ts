const months = {
  id: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

function month(value: string, locale: "id" | "en") {
  const [year, index] = value.split("-");
  const name = months[locale][Number(index) - 1];
  return name ? `${name} ${year}` : value;
}

export function formatRange(start: string, end: string, locale: "id" | "en" = "id") {
  return `${month(start, locale)} — ${month(end, locale)}`;
}
