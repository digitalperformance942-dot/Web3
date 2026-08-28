"use client";

const LANGS = [
  { code: "TH", label: "TH", flag: "🇹🇭" },
  { code: "MY", label: "MY", flag: "🇲🇾" },
  { code: "ID", label: "ID", flag: "🇮🇩" },
  { code: "KH", label: "KH", flag: "🇰🇭" },
  { code: "VN", label: "VN", flag: "🇻🇳" },
  { code: "LA", label: "LA", flag: "🇱🇦" },
] as const;

export default function LanguageSwitcher({
  value,
  onChange,
}: {
  value: string;
  onChange: (code: string) => void;
}) {
  return (
    <div className="flex items-center gap-1 p-1 rounded-full bg-[#1E2329] border border-[#2B3139]">
      {LANGS.map((l) => (
        <button
          key={l.code}
          onClick={() => onChange(l.code)}
          className={`px-2.5 py-1 rounded-full text-xs font-bold transition ${
            value === l.code
              ? "bg-[#F3BA2F] text-[#0B0E11]"
              : "text-[#848E9C] hover:text-white"
          }`}
          aria-label={l.code}
        >
          <span className="hidden sm:inline mr-1">{l.flag}</span>{l.code}
        </button>
      ))}
    </div>
  );
}

export { LANGS };
