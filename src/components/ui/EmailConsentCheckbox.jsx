/**
 * Case facultative « recevoir les e-mails Wish Maker ». Partagée par
 * l'inscription e-mail et par la création de compte via Google ou Apple.
 * Toujours décochée par défaut (RGPD : l'accord doit être un geste volontaire).
 */
export default function EmailConsentCheckbox({ checked, onChange }) {
  return (
    <label className="flex items-start gap-2.5 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 mt-0.5 rounded accent-[#5B6BF5] flex-shrink-0"
      />
      <span className="text-[12px] text-[#8A8A9A] leading-relaxed">
        Je veux recevoir par e-mail les vœux près de chez moi et les offres Wish Maker (facultatif).
        Désinscription à tout moment.
      </span>
    </label>
  )
}
