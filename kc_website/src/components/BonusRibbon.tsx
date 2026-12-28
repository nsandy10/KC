import Icon from "@/components/Icon";

// The plan's bonus, shown as a gift ribbon above the checklist (not as a list item).
export default function BonusRibbon({ text, ta }: { text: string; ta: boolean }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-ad-band px-5 py-4 text-white shadow-card">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ad-gold text-ad-maroon">
        <Icon name="redeem" className="text-[22px]" />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ad-gold">{ta ? "சிறப்பு போனஸ்" : "Special bonus"}</p>
        <p className="mt-0.5 font-serif text-lg font-semibold leading-snug">{text}</p>
      </div>
    </div>
  );
}
