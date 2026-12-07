import { useNavigate } from 'react-router-dom'

/**
 * Conditions Générales de Vente (CGV) — publiques, accessibles sans
 * authentification. Texte fourni par Wish Maker SAS (CGV_Wish_Maker_v1.3.pdf),
 * version 1.3 en vigueur au 3 décembre 2026. Seul écart avec le PDF : option
 * Urgent « pendant 24 heures » (durée réelle côté serveur, urgent_duration()).
 */
export default function CGV() {
  const navigate = useNavigate()

  return (
    <div
      className="public-fixed-page fixed inset-0 z-[1000] bg-white text-[#1A1A2E] antialiased flex flex-col overflow-hidden"
      style={{ width: '100vw', maxWidth: '100vw' }}
    >
      {/* Header */}
      <header className="border-b border-[#EEEEF2] flex-shrink-0 bg-white/80 backdrop-blur-md">
        <div className="max-w-[1100px] mx-auto px-5 sm:px-8 h-14 flex items-center justify-between">
          <button
            onClick={() => {
              if (window.history.length > 1) navigate(-1)
              else navigate('/')
            }}
            className="flex items-center gap-2 -ml-2 px-2 py-1.5 rounded-lg text-[13px] font-medium text-[#1A1A2E] hover:bg-[#F5F5F7] transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M15 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Retour
          </button>
          <span className="text-[12px] font-medium text-[#8A8A9A]">wishmaker.fr</span>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="max-w-[680px] mx-auto px-5 sm:px-6 py-10 sm:py-14">

          <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] leading-tight">
            Conditions Générales de Vente
          </h1>
          <p className="mt-2 text-[13px] text-[#8A8A9A]">
            Version 1.3 — En vigueur au 3 décembre 2026
          </p>

          <div className="mt-10 flex flex-col gap-10">

            <Section title="Article 1 — Préambule">
              <p>
                Les présentes Conditions Générales de Vente (« CGV ») régissent les achats effectués sur la plateforme Wish Maker, accessible via le site <a href="https://wishmaker.fr" className="text-[#5B6BF5] hover:underline">wishmaker.fr</a>, éditée par <strong className="font-semibold text-[#1A1A2E]">Wish Maker SAS</strong>, société par actions simplifiée au capital de 1 000 €, dont le siège social est situé 770 Chemin de la Nebrale, 81150 Labastide-de-Lévis (France), immatriculée au RCS d'Albi sous le numéro 104 364 047 (l'« Éditeur »). Contact : <a href="mailto:wm@wishmaker.fr" className="text-[#5B6BF5] hover:underline">wm@wishmaker.fr</a>.
              </p>
              <p>
                Les présentes CGV s'appliquent uniquement aux services payants proposés par la Plateforme (packs de vœux, options « Urgent » et « Prolongation »). Le service principal de mise en relation entre Wishers et Makers reste gratuit et est régi par les Conditions Générales d'Utilisation (« CGU »). Les termes définis dans les CGU ont le même sens dans les présentes CGV.
              </p>
              <p>
                Toute commande implique l'acceptation des présentes CGV, que l'Utilisateur déclare avoir lues avant de valider sa commande, en cochant la case prévue à cet effet.
              </p>
            </Section>

            <Section title="Article 2 — Produits proposés">
              <p>
                La Plateforme propose les services payants suivants :
              </p>
              <ul className="list-disc pl-5 flex flex-col gap-1.5">
                <li><strong className="font-semibold text-[#1A1A2E]">Gratuit</strong> : 3 vœux offerts chaque mois, renouvelés automatiquement ;</li>
                <li><strong className="font-semibold text-[#1A1A2E]">Pack Starter — 4,99 € TTC</strong> : 3 vœux supplémentaires, valables jusqu'à utilisation ;</li>
                <li><strong className="font-semibold text-[#1A1A2E]">Pack Essentiel — 9,99 € TTC</strong> : 7 vœux supplémentaires, valables jusqu'à utilisation ;</li>
                <li><strong className="font-semibold text-[#1A1A2E]">Pack Pro — 15,99 € TTC</strong> : 15 vœux supplémentaires, valables jusqu'à utilisation ;</li>
                <li><strong className="font-semibold text-[#1A1A2E]">Option « Urgent » — 1,99 € TTC</strong> : mise en avant prioritaire d'un vœu pendant 24 heures ;</li>
                <li><strong className="font-semibold text-[#1A1A2E]">Option « Prolongation » — 1,99 € TTC</strong> : extension de la durée de vie d'un vœu (7 jours par défaut, voir l'article 5.7 des CGU).</li>
              </ul>
              <p>
                L'Éditeur se réserve le droit de modifier la composition de son catalogue à tout moment, sans que cela puisse affecter les commandes en cours.
              </p>
              <p>
                <strong className="font-semibold text-[#1A1A2E]">Portée des options.</strong> L'achat d'un pack ou d'une option ne garantit ni qu'un vœu recevra une réponse, ni qu'il sera réalisé, ni la qualité d'une Prestation. Il ne modifie pas le rôle de l'Éditeur défini par les CGU (service de mise en relation, sans commission sur les Récompenses).
              </p>
            </Section>

            <Section title="Article 3 — Prix">
              <p>
                Les prix sont indiqués en euros (€) toutes taxes comprises (TTC), TVA française applicable au taux en vigueur incluse le cas échéant.
              </p>
              <p>
                L'Éditeur se réserve le droit de modifier ses prix à tout moment. Les services sont facturés sur la base des tarifs en vigueur au moment de la validation de la commande ; une modification de prix ne s'applique pas aux commandes déjà validées.
              </p>
            </Section>

            <Section title="Article 4 — Modalités de paiement">
              <p>
                Les paiements sont effectués en ligne par carte bancaire via notre prestataire de paiement Stripe Payments Europe Ltd., conforme aux normes PCI-DSS.
              </p>
              <p>
                Dans l'application Android, les achats sont réalisés via le système de facturation de Google Play. Le paiement est alors encaissé par Google selon ses propres conditions d'utilisation, avec le moyen de paiement enregistré sur le compte Google de l'Utilisateur, et le reçu est émis par Google.
              </p>
              <p>
                L'Éditeur ne stocke aucune donnée bancaire. Les informations de paiement sont traitées directement par Stripe ou par Google, selon leurs propres conditions et politiques de confidentialité.
              </p>
              <p>
                Le débit intervient immédiatement à la validation de la commande. Une facture électronique récapitulative est disponible sur demande à l'adresse <a href="mailto:wm@wishmaker.fr" className="text-[#5B6BF5] hover:underline">wm@wishmaker.fr</a>.
              </p>
            </Section>

            <Section title="Article 5 — Livraison">
              <p>
                Les services proposés étant des contenus numériques non fournis sur un support matériel, ils sont délivrés instantanément après validation du paiement :
              </p>
              <ul className="list-disc pl-5 flex flex-col gap-1.5">
                <li>les crédits de vœux sont ajoutés immédiatement au compte de l'Utilisateur ;</li>
                <li>les options « Urgent » et « Prolongation » prennent effet immédiatement sur le vœu concerné.</li>
              </ul>
            </Section>

            <Section title="Article 6 — Droit de rétractation">
              <p>
                Conformément à l'article L221-28 13° du Code de la consommation, l'Utilisateur Consommateur reconnaît expressément que la fourniture d'un contenu numérique non fourni sur un support matériel et débutant immédiatement après son achat (crédits de vœux ajoutés au compte, options activées sur un vœu) entraîne la renonciation à son droit de rétractation de 14 jours.
              </p>
              <p>
                En validant sa commande, l'Utilisateur demande expressément que l'exécution commence immédiatement, accepte cette renonciation et reconnaît avoir été informé de la perte de son droit de rétractation.
              </p>
            </Section>

            <Section title="Article 7 — Crédits de vœux : durée, remboursement et fin de compte">
              <p>
                7.1. Les crédits de vœux achetés restent valables jusqu'à leur utilisation. Les 3 vœux gratuits mensuels sont renouvelés chaque mois et ne se cumulent pas avec les crédits achetés.
              </p>
              <p>
                7.2. Les crédits achetés ne sont pas remboursables, sauf dans les cas prévus par les présentes CGV (article 8), par l'article 7.3 ci-dessous ou par la loi.
              </p>
              <p>
                7.3. En cas de suspension définitive ou de résiliation de son compte décidée par l'Éditeur (article 14 des CGU), les crédits de vœux non utilisés achetés par l'Utilisateur lui sont remboursés au prorata du prix payé, sur demande adressée à <a href="mailto:wm@wishmaker.fr" className="text-[#5B6BF5] hover:underline">wm@wishmaker.fr</a> ou d'office par l'Éditeur, par le moyen de paiement utilisé lors de l'achat.
              </p>
              <p>
                7.4. Si l'Utilisateur supprime son compte de sa propre initiative, les crédits non utilisés ne sont pas remboursés et sont perdus, sauf geste commercial de l'Éditeur ou droit impératif.
              </p>
            </Section>

            <Section title="Article 8 — Garantie légale, réclamation et service après-vente">
              <p>
                8.1. <strong className="font-semibold text-[#1A1A2E]">Garantie légale de conformité.</strong> L'Éditeur est tenu de fournir les contenus et services numériques conformément à la commande et répond des défauts de conformité existant lors de la fourniture, dans les conditions des articles L224-25-1 et suivants du Code de la consommation. Le Consommateur peut demander la mise en conformité, puis, à défaut, une réduction du prix ou la résolution du contrat, selon les conditions légales.
              </p>
              <p>
                8.2. <strong className="font-semibold text-[#1A1A2E]">Réclamation.</strong> Toute réclamation relative à une commande peut être adressée par e-mail à <a href="mailto:wm@wishmaker.fr" className="text-[#5B6BF5] hover:underline">wm@wishmaker.fr</a>. Le délai de réponse est de 48 heures ouvrées.
              </p>
              <p>
                8.3. <strong className="font-semibold text-[#1A1A2E]">Dysfonctionnement avéré.</strong> En cas de dysfonctionnement avéré (crédits non livrés, option non activée), l'Éditeur s'engage à effectuer la livraison du service ou à procéder au remboursement intégral de la transaction.
              </p>
            </Section>

            <Section title="Article 9 — Médiation de la consommation">
              <p>
                Conformément aux articles L611-1 et suivants du Code de la consommation, en cas de litige non résolu à l'amiable avec l'Éditeur, l'Utilisateur Consommateur peut recourir gratuitement à un médiateur de la consommation en vue d'une résolution amiable du litige : le Centre de la Médiation de la Consommation de Conciliateurs de Justice (CM2C), 49 rue de Ponthieu, 75008 Paris, tél. 01 89 47 00 14, e-mail <a href="mailto:litiges@cm2c.net" className="text-[#5B6BF5] hover:underline">litiges@cm2c.net</a>, site internet : <a href="https://www.cm2c.net/declarer-un-litige.php" target="_blank" rel="noopener noreferrer" className="text-[#5B6BF5] hover:underline">https://www.cm2c.net/declarer-un-litige.php</a>.
              </p>
            </Section>

            <Section title="Article 10 — Données personnelles">
              <p>
                Les données nécessaires au traitement des commandes sont traitées conformément à la Politique de confidentialité, accessible à l'adresse <a href="/privacy" className="text-[#5B6BF5] hover:underline">wishmaker.fr/privacy</a>.
              </p>
            </Section>

            <Section title="Article 11 — Loi applicable et juridiction compétente">
              <p>
                Les présentes CGV sont soumises au droit français. En cas de litige, les parties recherchent d'abord une solution amiable. À défaut, le Consommateur peut saisir, à son choix, la juridiction du lieu où il demeurait lors de la conclusion du contrat ou de la survenance du fait dommageable, ou toute autre juridiction compétente en vertu de la loi. Pour les Utilisateurs agissant à titre professionnel et commerçants, les tribunaux d'Albi (81) sont seuls compétents.
              </p>
            </Section>
          </div>

          {/* Footer */}
          <footer className="mt-16 pt-6 border-t border-[#EEEEF2] flex items-center justify-between text-[12px] text-[#8A8A9A] flex-wrap gap-3">
            <span>Wish Maker SAS</span>
            <div className="flex items-center gap-3 flex-wrap">
              <button onClick={() => navigate('/support')} className="hover:text-[#5B6BF5] transition-colors">Support</button>
              <span className="text-[#D0D0D8]">·</span>
              <button onClick={() => navigate('/mentions-legales')} className="hover:text-[#5B6BF5] transition-colors">Mentions légales</button>
              <span className="text-[#D0D0D8]">·</span>
              <button onClick={() => navigate('/cgu')} className="hover:text-[#5B6BF5] transition-colors">CGU</button>
              <span className="text-[#D0D0D8]">·</span>
              <button onClick={() => navigate('/privacy')} className="hover:text-[#5B6BF5] transition-colors">Confidentialité</button>
              <span className="text-[#D0D0D8]">·</span>
              <button onClick={() => navigate('/')} className="hover:text-[#5B6BF5] transition-colors">← Accueil</button>
            </div>
          </footer>
        </div>
      </main>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <section>
      <h2 className="text-[16px] font-bold tracking-[-0.01em] text-[#1A1A2E] mb-3">
        {title}
      </h2>
      <div className="text-[14px] sm:text-[14.5px] leading-[1.7] text-[#3A3A4E] flex flex-col gap-3">
        {children}
      </div>
    </section>
  )
}
