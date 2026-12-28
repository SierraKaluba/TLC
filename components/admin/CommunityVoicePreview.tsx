type CommunityVoicePreviewProps = {
  name: string;
  profile: string;
  text: string;
  avatar: string;
};

export default function CommunityVoicePreview({ name, profile, text, avatar }: CommunityVoicePreviewProps) {
  return (
    <section aria-labelledby="community-voice-preview-title" className="mt-5 rounded-xl border border-slate-200 bg-[#f5f3ed] p-4 sm:p-5">
      <h4 id="community-voice-preview-title" className="text-sm font-semibold text-slate-800">Aperçu sur le site</h4>
      <p className="mt-1 text-xs text-slate-500">Voici la carte que les visiteurs verront dans « Parcours illustratifs ».</p>
      <article className="mt-4 flex min-h-52 max-w-md flex-col rounded-2xl border border-slate-200 bg-white p-5 text-slate-800 shadow-sm">
        <blockquote className="mb-5 flex-1 whitespace-pre-wrap break-words text-sm leading-6">« {text || "Le témoignage apparaîtra ici…"} »</blockquote>
        <div className="flex items-center gap-3 border-t border-slate-100 pt-3">
          {avatar ? <img src={avatar} alt="" className="h-10 w-10 rounded-full border border-slate-200 object-cover" /> : <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-slate-200 bg-[#f5f3ed] font-bold text-[#9a783b]">{name.trim().slice(0, 1).toUpperCase() || "P"}</span>}
          <div className="min-w-0">
            <strong className="block break-words text-sm">{name || "Nom ou pseudonyme"}</strong>
            <span className="block break-words text-xs text-slate-500">{profile || "Profil / domaine"}</span>
          </div>
        </div>
      </article>
    </section>
  );
}
