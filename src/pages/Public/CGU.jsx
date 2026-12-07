import { useNavigate } from 'react-router-dom'

/**
 * Conditions Générales d'Utilisation (CGU) — publiques, accessibles sans
 * authentification. Texte fourni par Wish Maker SAS (CGU_Wish_Maker_v2.0.pdf),
 * version 2.0 en vigueur au 3 décembre 2026.
 */
export default function CGU() {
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
            Conditions Générales d'Utilisation
          </h1>
          <p className="mt-2 text-[13px] text-[#8A8A9A]">
            Version 2.0 — En vigueur au 3 décembre 2026
          </p>

          <div className="mt-10 flex flex-col gap-10">

            <Section title="Article 1 — Préambule et éditeur">
              <p>
                Les présentes Conditions Générales d'Utilisation (« CGU ») régissent l'accès et l'utilisation de la plateforme Wish Maker, accessible via le site <a href="https://wishmaker.fr" className="text-[#5B6BF5] hover:underline">wishmaker.fr</a> et son application web progressive (PWA) (la « Plateforme »).
              </p>
              <p>
                La Plateforme est éditée par <strong className="font-semibold text-[#1A1A2E]">Wish Maker SAS</strong>, société par actions simplifiée au capital de 1 000 €, dont le siège social est situé 770 Chemin de la Nebrale, 81150 Labastide-de-Lévis (France), immatriculée au RCS d'Albi sous le numéro 104 364 047 (l'« Éditeur »). Contact : <a href="mailto:wm@wishmaker.fr" className="text-[#5B6BF5] hover:underline">wm@wishmaker.fr</a>. Directeur de la publication : Christophe Simonin. Les informations d'hébergement figurent dans les Mentions légales.
              </p>
              <p>
                Toute utilisation de la Plateforme suppose l'acceptation des présentes CGU. Si vous ne les acceptez pas, vous devez vous abstenir d'utiliser la Plateforme.
              </p>
            </Section>

            <Section title="Article 2 — Définitions">
              <ul className="list-disc pl-5 flex flex-col gap-1.5">
                <li><strong className="font-semibold text-[#1A1A2E]">Utilisateur</strong> : toute personne physique majeure inscrite sur la Plateforme.</li>
                <li><strong className="font-semibold text-[#1A1A2E]">Wisher</strong> : Utilisateur qui publie un Vœu.</li>
                <li><strong className="font-semibold text-[#1A1A2E]">Maker</strong> : Utilisateur qui répond à un Vœu pour proposer son aide.</li>
                <li><strong className="font-semibold text-[#1A1A2E]">Maker Professionnel</strong> : Maker qui agit à titre professionnel (entrepreneur individuel, micro-entrepreneur, artisan, profession libérale, etc.).</li>
                <li><strong className="font-semibold text-[#1A1A2E]">Consommateur</strong> : Utilisateur qui agit à des fins qui n'entrent pas dans le cadre de son activité professionnelle.</li>
                <li><strong className="font-semibold text-[#1A1A2E]">Vœu</strong> : annonce publiée par un Wisher décrivant un besoin localisé.</li>
                <li><strong className="font-semibold text-[#1A1A2E]">Prestation</strong> : service ou coup de main fourni par un Maker à un Wisher à la suite d'un Vœu.</li>
                <li><strong className="font-semibold text-[#1A1A2E]">Récompense</strong> : contrepartie, le cas échéant, convenue librement entre le Wisher et le Maker pour une Prestation. Elle peut être nulle : un Vœu peut être réalisé à titre gratuit, par entraide.</li>
                <li><strong className="font-semibold text-[#1A1A2E]">Contenu</strong> : tout texte, photo, message, avis ou autre élément publié ou transmis par un Utilisateur.</li>
                <li><strong className="font-semibold text-[#1A1A2E]">Options payantes</strong> : packs de vœux et options « Urgent » et « Prolongation », régis par les CGV.</li>
              </ul>
            </Section>

            <Section title="Article 3 — Acceptation, preuve et hiérarchie des documents">
              <p>
                3.1. L'Utilisateur accepte les CGU lors de son inscription, en cochant la case prévue à cet effet (y compris lorsqu'il s'inscrit avec un compte Google ou Apple). L'Éditeur conserve la trace de la version acceptée, de la date et de l'heure de l'acceptation. Ces enregistrements font foi entre les parties, sauf preuve contraire.
              </p>
              <p>
                3.2. Les CGU en vigueur sont accessibles à tout moment à l'adresse <a href="/cgu" className="text-[#5B6BF5] hover:underline">wishmaker.fr/cgu</a> et peuvent être imprimées ou enregistrées.
              </p>
              <p>
                3.3. Les CGU, les CGV, la Politique de confidentialité et les Mentions légales forment l'ensemble contractuel applicable. En cas de contradiction, les CGV prévalent pour les Options payantes et la Politique de confidentialité pour les données personnelles.
              </p>
            </Section>

            <Section title="Article 4 — Inscription et compte">
              <p>
                4.1. <strong className="font-semibold text-[#1A1A2E]">Conditions.</strong> L'inscription est gratuite et réservée aux personnes physiques âgées d'au moins 18 ans et juridiquement capables. L'Éditeur peut demander un justificatif d'identité ou d'âge et peut refuser une inscription pour un motif légitime.
              </p>
              <p>
                4.2. <strong className="font-semibold text-[#1A1A2E]">Création.</strong> Le compte se crée avec une adresse e-mail valide, ou via un compte Google ou Apple, et la communication de données d'identification (prénom, nom, pseudo, ville).
              </p>
              <p>
                4.3. <strong className="font-semibold text-[#1A1A2E]">Exactitude.</strong> L'Utilisateur fournit des informations exactes, complètes et à jour, et garantit qu'elles ne portent atteinte à aucun droit de tiers. Il ne peut pas usurper l'identité d'autrui ni choisir un pseudo trompeur ou contraire à l'ordre public.
              </p>
              <p>
                4.4. <strong className="font-semibold text-[#1A1A2E]">Un compte par personne.</strong> Le compte est personnel et non cessible. Il est interdit d'en créer plusieurs, ou d'en créer un nouveau après une suspension ou une résiliation prononcée par l'Éditeur.
              </p>
              <p>
                4.5. <strong className="font-semibold text-[#1A1A2E]">Sécurité.</strong> L'Utilisateur protège ses identifiants et informe sans délai l'Éditeur de toute utilisation non autorisée. Il est responsable de toute action réalisée depuis son compte, sauf compromission qu'il n'a pu empêcher et qu'il a signalée rapidement.
              </p>
            </Section>

            <Section title="Article 5 — Description du service et rôle de la Plateforme">
              <p>
                5.1. Wish Maker est un <strong className="font-semibold text-[#1A1A2E]">service de mise en relation</strong> : il permet de publier des Vœux géolocalisés, de les consulter sur une carte et d'échanger par messagerie pour organiser leur réalisation.
              </p>
              <p>
                5.2. <strong className="font-semibold text-[#1A1A2E]">L'Éditeur n'est ni partie, ni garant.</strong> L'Éditeur n'est pas partie aux échanges, accords ou contrats conclus entre Utilisateurs. Il n'est ni l'employeur, ni le mandataire, ni le représentant, ni le courtier, ni l'assureur d'un Utilisateur. Il ne fournit aucune Prestation, ne fixe pas les Récompenses, ne perçoit aucune commission sur les Récompenses, ne reçoit ni ne conserve aucun fonds correspondant à une Récompense, et ne garantit ni la réalisation d'un Vœu, ni la qualité, la sécurité ou la légalité d'une Prestation, ni la solvabilité, l'identité ou les compétences d'un Utilisateur.
              </p>
              <p>
                5.3. <strong className="font-semibold text-[#1A1A2E]">Pas de vérification systématique.</strong> Sauf mention expresse, l'Éditeur ne vérifie ni l'identité, ni les diplômes, ni les qualifications, ni les assurances, ni les antécédents des Utilisateurs. Un profil, un badge ou une mention affichés sur la Plateforme reposent sur les déclarations de l'Utilisateur. Il appartient à chacun de procéder aux vérifications qui lui paraissent nécessaires avant de s'engager.
              </p>
              <p>
                5.4. <strong className="font-semibold text-[#1A1A2E]">Classement et mise en avant.</strong> Les Vœux sont présentés selon des critères comme la distance, la fraîcheur et les mots-clés. Les Vœux bénéficiant de l'option payante « Urgent » sont mis en avant et signalés comme tels. L'Éditeur peut faire évoluer ces critères.
              </p>
              <p>
                5.5. <strong className="font-semibold text-[#1A1A2E]">Le mode « Urgent » n'est pas un service d'urgence.</strong> Il met un Vœu en avant auprès des Makers proches. Il ne remplace en aucun cas les services de secours (112, 15, 17, 18). Aucun Vœu ne doit porter sur une situation mettant en danger la vie ou la santé d'une personne.
              </p>
              <p>
                5.6. <strong className="font-semibold text-[#1A1A2E]">Disponibilité.</strong> L'Éditeur s'efforce d'assurer l'accès à la Plateforme mais ne garantit ni une disponibilité continue, ni qu'un Vœu recevra une réponse.
              </p>
              <p>
                5.7. <strong className="font-semibold text-[#1A1A2E]">Durée de vie d'un Vœu.</strong> Un Vœu reste publié pendant 7 jours à compter de sa publication, sauf prolongation par l'option payante « Prolongation », clôture par le Wisher ou retrait par l'Éditeur en application de l'article 14. À l'issue de ce délai, le Vœu n'est plus visible des autres Utilisateurs.
              </p>
            </Section>

            <Section title="Article 6 — Relation entre Wisher et Maker">
              <p>
                6.1. <strong className="font-semibold text-[#1A1A2E]">Contrat direct.</strong> Lorsqu'un Wisher et un Maker se mettent d'accord, ils concluent directement entre eux un contrat de prestation de services (ou, si aucune Récompense n'est prévue, un accord d'entraide), auquel l'Éditeur est étranger. Ils en fixent librement le contenu, la date, le lieu, la Récompense et ses modalités de paiement, hors de la Plateforme. Il leur est conseillé de formaliser par écrit (messagerie de la Plateforme comprise) ce qui a été convenu : nature de la Prestation, prix, date, matériel, annulation.
              </p>
              <p>
                6.2. <strong className="font-semibold text-[#1A1A2E]">Indépendance du Maker.</strong> Le Maker agit en toute indépendance. Il choisit librement les Vœux auxquels il répond, ses horaires, ses moyens et ses méthodes. Aucun lien de subordination n'existe entre lui et l'Éditeur, ni entre lui et le Wisher du seul fait de l'utilisation de la Plateforme. Aucune exclusivité ni aucun revenu minimum ne sont garantis.
              </p>
              <p>
                6.3. <strong className="font-semibold text-[#1A1A2E]">Validation dans l'application.</strong> Le bouton de validation de la réalisation d'un Vœu est une fonctionnalité déclarative qui permet de clôturer un Vœu. Elle ne constitue ni une preuve de paiement, ni une reconnaissance de conformité ou de qualité de la Prestation, ni une renonciation à un recours entre Utilisateurs, ni une garantie de l'Éditeur.
              </p>
              <p>
                6.4. <strong className="font-semibold text-[#1A1A2E]">Paiement.</strong> La Récompense, lorsqu'elle existe, est due par le Wisher directement au Maker selon ce qui a été convenu. Pour éviter tout litige, il est conseillé de ne pas payer à l'avance l'intégralité d'une Prestation, de privilégier un moyen de paiement traçable et de demander une preuve de paiement.
              </p>
              <p>
                6.5. <strong className="font-semibold text-[#1A1A2E]">Annulation.</strong> L'annulation d'une Prestation relève du seul accord entre le Wisher et le Maker. Un Utilisateur qui s'engage puis ne se présente pas, de façon répétée et sans justification, peut faire l'objet des mesures prévues à l'article 14.
              </p>
            </Section>

            <Section title="Article 7 — Engagements du Wisher">
              <p>
                Le Wisher s'engage à :
              </p>
              <ul className="list-disc pl-5 flex flex-col gap-1.5">
                <li>décrire son Vœu de manière exacte, loyale et complète (nature, lieu approximatif, durée, difficultés, matériel nécessaire, Récompense proposée) ;</li>
                <li>ne publier que des Vœux licites et réalisables sans mise en danger de quiconque ;</li>
                <li>assurer au Maker des conditions de sécurité raisonnables au lieu de la Prestation, et l'informer des risques connus (animal dangereux, installation défectueuse, etc.) ;</li>
                <li>ne pas imposer de Prestation dépassant ce qui a été convenu ;</li>
                <li>payer la Récompense convenue dans les conditions fixées avec le Maker ;</li>
                <li>ne pas communiquer publiquement son adresse exacte ni ses coordonnées : il ne les transmet qu'au Maker qu'il a choisi ;</li>
                <li>sélectionner le Maker sous sa seule responsabilité, notamment lorsque la Prestation concerne des enfants, des animaux, des biens de valeur ou l'accès à son domicile.</li>
              </ul>
            </Section>

            <Section title="Article 8 — Engagements du Maker">
              <p>
                8.1. Le Maker s'engage à :
              </p>
              <ul className="list-disc pl-5 flex flex-col gap-1.5">
                <li>ne proposer que des Prestations qu'il est légalement et techniquement en mesure de fournir ;</li>
                <li>exécuter la Prestation avec diligence, conformément à ce qui a été convenu avec le Wisher ;</li>
                <li>respecter les règles de sécurité applicables et disposer, lorsque la loi l'exige, des diplômes, agréments, déclarations et assurances nécessaires ;</li>
                <li>être couvert par une assurance de responsabilité civile adaptée à la Prestation ; un Maker Professionnel doit en outre détenir les assurances obligatoires pour son activité (responsabilité civile professionnelle, garantie décennale lorsque la loi l'impose, etc.) ;</li>
                <li>ne pas sous-traiter la Prestation à un tiers sans l'accord du Wisher ;</li>
                <li>traiter avec discrétion les informations auxquelles il accède chez le Wisher.</li>
              </ul>
              <p>
                8.2. <strong className="font-semibold text-[#1A1A2E]">Activités réglementées.</strong> Certaines Prestations ne peuvent être réalisées que par des personnes qualifiées, agréées ou déclarées (par exemple travaux d'électricité ou de gaz, garde d'enfants de moins de trois ans, pension d'animaux à titre professionnel, soins ou actes de santé). Le Maker déclare remplir toutes les conditions légales applicables et en répond seul.
              </p>
              <p>
                8.2 bis. <strong className="font-semibold text-[#1A1A2E]">Garde d'enfants.</strong> Le Maker qui propose de garder des enfants déclare ne faire l'objet d'aucune interdiction d'exercer auprès de mineurs ni d'aucune condamnation incompatible avec cette activité, et s'engage à le justifier sur demande du Wisher. L'Éditeur ne contrôle ni les antécédents ni les qualifications des Makers : le Wisher procède lui-même aux vérifications utiles (références, entretien préalable, première rencontre en sa présence) et reste responsable de la surveillance qu'il organise. Le Maker Professionnel respecte les règles d'agrément ou de déclaration applicables à l'accueil de mineurs.
              </p>
              <p>
                8.3. <strong className="font-semibold text-[#1A1A2E]">Makers Professionnels.</strong> Le Maker Professionnel déclare agir à titre professionnel, le signale lorsque la Plateforme le lui permet, et respecte seul toutes les obligations qui lui incombent envers ses clients : identification (SIREN, nom, adresse), information précontractuelle et devis, facturation, prix, droit de rétractation et garanties légales lorsqu'ils s'appliquent, adhésion à un médiateur de la consommation et communication de ses coordonnées, déclarations fiscales et sociales. L'Éditeur n'est pas responsable du respect de ces obligations par les Makers Professionnels.
              </p>
            </Section>

            <Section title="Article 9 — Contenus et services interdits">
              <p>
                Il est interdit de publier, proposer, demander ou réaliser via la Plateforme :
              </p>
              <ul className="list-disc pl-5 flex flex-col gap-1.5">
                <li>tout contenu ou Vœu illicite, injurieux, diffamatoire, haineux, discriminatoire, violent, harcelant, pornographique ou portant atteinte à la dignité, à la vie privée ou au droit à l'image d'un tiers ;</li>
                <li>tout service à caractère sexuel ou de prostitution, y compris sous couvert de massage, d'animation ou d'accompagnement ;</li>
                <li>toute activité contraire à la loi : vente ou fourniture d'alcool à des mineurs, de stupéfiants, de médicaments, d'armes, de produits contrefaits ou volés, travail dissimulé, jeux d'argent, pyramides de revenus ;</li>
                <li>les actes médicaux, paramédicaux ou thérapeutiques réservés aux professionnels de santé, et toute pratique pouvant constituer un exercice illégal d'une profession réglementée ;</li>
                <li>le transport de personnes à titre onéreux en dehors du cadre légal, ainsi que le transport de marchandises dangereuses ou illicites ;</li>
                <li>tout travail dangereux sans les qualifications et protections requises (travaux en hauteur, électricité, gaz, produits dangereux) ;</li>
                <li>tout refus de Prestation fondé sur un motif discriminatoire prohibé par la loi ;</li>
                <li>l'usurpation d'identité, les faux comptes, les faux avis, la sollicitation de paiement frauduleuse (hameçonnage, fausses avances, escroqueries) ;</li>
                <li>la collecte, l'extraction automatisée (scraping) ou la réutilisation des données de la Plateforme ou des Utilisateurs ;</li>
                <li>toute action visant à contourner la modération, à perturber le fonctionnement technique de la Plateforme ou à porter atteinte à sa sécurité ;</li>
                <li>l'utilisation de la Plateforme pour solliciter des Utilisateurs à des fins commerciales étrangères au service (démarchage, publicité).</li>
              </ul>
            </Section>

            <Section title="Article 10 — Conseils de sécurité">
              <p>
                Ces conseils ne créent aucune obligation à la charge de l'Éditeur et ne le rendent pas garant de la sécurité des Utilisateurs.
              </p>
              <ul className="list-disc pl-5 flex flex-col gap-1.5">
                <li>Échanger via la messagerie de la Plateforme, qui conserve une trace des échanges.</li>
                <li>Fixer un premier rendez-vous dans un lieu public lorsque c'est possible, et prévenir un proche.</li>
                <li>Ne jamais communiquer de coordonnées bancaires, de mots de passe ou de codes de vérification.</li>
                <li>Se méfier des demandes de paiement anticipé important ou des offres anormalement avantageuses.</li>
                <li>Vérifier, avant de confier un enfant, un animal ou un bien de valeur, l'identité et les références du Maker.</li>
                <li>Signaler sans délai tout comportement suspect via le bouton de signalement.</li>
              </ul>
            </Section>

            <Section title="Article 11 — Géolocalisation, messagerie et vie privée">
              <p>
                11.1. La Plateforme utilise la localisation (ville ou coordonnées approximatives) pour afficher les Vœux sur une carte et calculer des distances. En publiant un Vœu, le Wisher accepte que sa localisation approximative soit visible des autres Utilisateurs. L'adresse exacte ne doit être transmise qu'au Maker choisi, dans la messagerie.
              </p>
              <p>
                11.2. Les messages entre Utilisateurs sont privés. L'Éditeur n'a pas d'obligation générale de surveillance, mais les messages, photos et descriptions peuvent faire l'objet d'une analyse automatisée, réalisée par l'Éditeur, pour détecter les contenus interdits, et être consultés par l'Éditeur à la suite d'un signalement, pour assurer la sécurité du service ou sur demande des autorités.
              </p>
              <p>
                11.3. L'Utilisateur s'interdit de publier des données personnelles de tiers (adresse, téléphone, photos identifiables) sans leur accord.
              </p>
              <p>
                11.4. Le traitement des données personnelles est détaillé dans la Politique de confidentialité.
              </p>
            </Section>

            <Section title="Article 12 — Avis et évaluations">
              <p>
                Les avis doivent refléter une expérience réelle. Sont interdits les avis rédigés contre rémunération, par un proche, par un concurrent, ou de manière injurieuse. L'Éditeur ne vérifie pas systématiquement l'authenticité des avis, peut les modérer et les supprimer en cas de non-respect des CGU. Un Utilisateur peut répondre à un avis le concernant ou le signaler.
              </p>
            </Section>

            <Section title="Article 13 — Contenus publiés par les Utilisateurs">
              <p>
                13.1. <strong className="font-semibold text-[#1A1A2E]">Garanties.</strong> L'Utilisateur est seul responsable des Contenus qu'il publie. Il garantit détenir tous les droits nécessaires (droits d'auteur, droit à l'image, accord des personnes identifiables) et que ses Contenus ne portent atteinte à aucun droit de tiers ni à aucune règle de droit.
              </p>
              <p>
                13.2. <strong className="font-semibold text-[#1A1A2E]">Licence.</strong> L'Utilisateur reste titulaire de ses droits. Il concède à l'Éditeur, à titre gratuit, non exclusif et pour le monde entier, le droit d'héberger, de reproduire, d'adapter techniquement (redimensionnement, compression), d'analyser à des fins de modération et d'afficher ses Contenus, uniquement pour faire fonctionner, sécuriser et promouvoir le service, pour la durée d'existence du compte et pendant les durées légales de conservation.
              </p>
              <p>
                13.3. <strong className="font-semibold text-[#1A1A2E]">Retrait.</strong> L'Éditeur peut retirer ou rendre inaccessible tout Contenu manifestement illicite ou contraire aux CGU (article 14).
              </p>
            </Section>

            <Section title="Article 14 — Modération et signalement">
              <p>
                14.1. <strong className="font-semibold text-[#1A1A2E]">Modération.</strong> L'Éditeur combine une modération automatique avant publication (texte et photos) et une modération a posteriori, avec intervention humaine, notamment à la suite de signalements.
              </p>
              <p>
                14.2. <strong className="font-semibold text-[#1A1A2E]">Signaler un contenu.</strong> Toute personne, Utilisateur ou non, peut signaler un contenu ou un comportement qu'elle estime illicite ou contraire aux CGU via le bouton de signalement ou par e-mail à <a href="mailto:wm@wishmaker.fr" className="text-[#5B6BF5] hover:underline">wm@wishmaker.fr</a>. Pour être traité efficacement, le signalement indique : l'identité du déclarant, la localisation précise du contenu (lien), les motifs pour lesquels il est jugé illicite, et une explication suffisamment étayée. L'Éditeur accuse réception et informe l'auteur du signalement de sa décision. Le signalement abusif ou de mauvaise foi peut entraîner les mesures prévues ci-dessous.
              </p>
              <p>
                14.3. <strong className="font-semibold text-[#1A1A2E]">Mesures.</strong> En cas de manquement aux CGU ou à la loi, l'Éditeur peut, de manière proportionnée : retirer ou masquer un Contenu, avertir l'Utilisateur, restreindre certaines fonctionnalités, suspendre le compte temporairement ou le résilier définitivement. Les mesures peuvent être appliquées sans préavis lorsque le manquement est grave (sécurité des personnes, fraude, contenu manifestement illicite) ou répété.
              </p>
              <p>
                14.4. <strong className="font-semibold text-[#1A1A2E]">Information et recours.</strong> Sauf impératif légal contraire (enquête judiciaire, urgence), l'Éditeur informe l'Utilisateur concerné de la mesure prise, du motif, du fait que la décision repose ou non sur un traitement automatisé, et des voies de recours. L'Utilisateur peut contester la décision dans un délai de 15 jours en écrivant à <a href="mailto:wm@wishmaker.fr" className="text-[#5B6BF5] hover:underline">wm@wishmaker.fr</a> ; l'Éditeur réexamine la situation avec intervention humaine et répond dans un délai raisonnable.
              </p>
              <p>
                14.5. <strong className="font-semibold text-[#1A1A2E]">Coopération avec les autorités.</strong> L'Éditeur conserve les données d'identification des auteurs de contenus pendant la durée légale et les communique aux autorités judiciaires et administratives compétentes sur réquisition. Il peut signaler aux autorités les contenus ou comportements pouvant constituer une infraction.
              </p>
            </Section>

            <Section title="Article 15 — Litiges entre Utilisateurs">
              <p>
                15.1. <strong className="font-semibold text-[#1A1A2E]">Principe.</strong> Tout différend lié à une Prestation, à une Récompense, à un dommage ou à la conduite d'un autre Utilisateur relève exclusivement de la relation entre les Utilisateurs concernés. Ceux-ci s'engagent à rechercher d'abord une solution amiable.
              </p>
              <p>
                15.2. <strong className="font-semibold text-[#1A1A2E]">Absence de rôle d'arbitre ou de médiateur.</strong> L'Éditeur n'est ni juge, ni arbitre, ni médiateur. Il n'a pas l'obligation d'intervenir, de trancher un litige, de rembourser ou d'indemniser un Utilisateur. Il peut, à titre facultatif, faciliter le contact entre Utilisateurs ou prendre les mesures prévues à l'article 14, sans que cela engage sa responsabilité ni ne constitue une reconnaissance de responsabilité.
              </p>
              <p>
                15.3. <strong className="font-semibold text-[#1A1A2E]">Preuves.</strong> Chaque Utilisateur conserve les éléments utiles à sa défense (échanges, photos, devis, preuves de paiement). L'Éditeur peut communiquer les données nécessaires à un Utilisateur ou à son conseil uniquement dans le cadre légal : réquisition, décision de justice ou autre obligation légale.
              </p>
              <p>
                15.4. <strong className="font-semibold text-[#1A1A2E]">Recours.</strong> Chaque Utilisateur renonce, dans la limite permise par la loi, à tout recours contre l'Éditeur à raison d'un litige l'opposant à un autre Utilisateur. Cette renonciation ne s'applique ni en cas de manquement de l'Éditeur à ses propres obligations, ni aux droits que la loi reconnaît aux Consommateurs.
              </p>
              <p>
                15.5. <strong className="font-semibold text-[#1A1A2E]">Médiation avec un Maker Professionnel.</strong> Le Consommateur en litige avec un Maker Professionnel peut recourir au médiateur de la consommation dont ce Maker doit communiquer les coordonnées.
              </p>
            </Section>

            <Section title="Article 16 — Responsabilité de l'Éditeur">
              <p>
                16.1. En sa qualité d'intermédiaire de mise en relation et d'hébergeur de Contenus, l'Éditeur n'est pas responsable :
              </p>
              <ul className="list-disc pl-5 flex flex-col gap-1.5">
                <li>des Contenus publiés par les Utilisateurs, dès lors qu'il n'en avait pas connaissance effective, ou qu'il les a retirés promptement après notification ;</li>
                <li>de l'existence, de la qualité, de la sécurité, de la légalité et du résultat des Prestations ;</li>
                <li>des accidents, dommages corporels ou matériels, vols, dégradations ou préjudices survenus à l'occasion d'une Prestation ;</li>
                <li>des paiements, Récompenses et engagements convenus entre Utilisateurs ;</li>
                <li>des litiges entre Utilisateurs ;</li>
                <li>des interruptions du service pour maintenance, cause technique ou cause extérieure (panne d'hébergeur, attaque informatique, force majeure) ;</li>
                <li>du contenu des sites ou services tiers vers lesquels la Plateforme renvoie (cartographie, paiement, etc.).</li>
              </ul>
              <p>
                16.2. <strong className="font-semibold text-[#1A1A2E]">Limitation.</strong> Dans la mesure permise par la loi, la responsabilité totale de l'Éditeur envers un Utilisateur Maker Professionnel est limitée au montant payé par cet Utilisateur à l'Éditeur au cours des 12 mois précédant le fait générateur. Cette limitation ne s'applique pas aux Consommateurs.
              </p>
              <p>
                16.3. <strong className="font-semibold text-[#1A1A2E]">Réserves.</strong> Aucune stipulation des CGU n'exclut ni ne limite la responsabilité de l'Éditeur en cas de dol, de faute lourde, de dommage corporel, ni les droits impératifs reconnus par la loi aux Consommateurs.
              </p>
              <p>
                16.4. La Plateforme est fournie dans l'état, sans garantie d'absence totale d'erreur ou d'interruption.
              </p>
            </Section>

            <Section title="Article 17 — Responsabilité et garanties des Utilisateurs">
              <p>
                17.1. Chaque Utilisateur répond de ses actes, de ses Contenus, de ses Prestations et de ses engagements envers les autres Utilisateurs et les tiers.
              </p>
              <p>
                17.2. <strong className="font-semibold text-[#1A1A2E]">Garantie de l'Éditeur.</strong> L'Utilisateur garantit l'Éditeur contre toute réclamation, action ou condamnation de tiers (y compris d'un autre Utilisateur) résultant d'un manquement de sa part aux CGU ou à la loi, et prend en charge, à hauteur du préjudice établi, les frais et dommages-intérêts correspondants, y compris des frais de défense raisonnables.
              </p>
              <p>
                17.3. <strong className="font-semibold text-[#1A1A2E]">Assurances.</strong> Chaque Utilisateur est seul responsable de souscrire les assurances adaptées à son activité. L'Éditeur ne fournit aucune assurance et ne couvre aucun dommage résultant d'une Prestation. Le Wisher est invité à vérifier que son assurance habitation couvre les interventions de tiers à son domicile.
              </p>
            </Section>

            <Section title="Article 18 — Suspension, résiliation et suppression du compte">
              <p>
                18.1. <strong className="font-semibold text-[#1A1A2E]">Par l'Utilisateur.</strong> L'Utilisateur peut supprimer son compte à tout moment depuis son profil. Sa suppression n'efface pas ses obligations nées avant la suppression (paiement d'une Récompense due, par exemple).
              </p>
              <p>
                18.2. <strong className="font-semibold text-[#1A1A2E]">Par l'Éditeur.</strong> L'Éditeur peut suspendre ou résilier un compte dans les conditions de l'article 14, notamment en cas de manquement grave ou répété aux CGU, de fraude, d'atteinte à la sécurité des personnes ou d'inactivité prolongée (après information préalable).
              </p>
              <p>
                18.3. <strong className="font-semibold text-[#1A1A2E]">Effets.</strong> La suppression entraîne celle ou l'anonymisation des données, sous réserve des obligations légales de conservation prévues par la Politique de confidentialité. En cas de suspension définitive ou de résiliation décidée par l'Éditeur, les crédits de vœux non utilisés achetés par l'Utilisateur lui sont remboursés au prorata, selon les modalités prévues par les CGV.
              </p>
              <p>
                18.4. <strong className="font-semibold text-[#1A1A2E]">Survie.</strong> Les articles relatifs à la responsabilité, aux litiges, à la propriété intellectuelle et au droit applicable survivent à la fin du compte.
              </p>
            </Section>

            <Section title="Article 19 — Obligations fiscales et sociales">
              <p>
                Les revenus tirés de Prestations peuvent être imposables et soumis à des obligations sociales (déclaration de revenus, statut d'entrepreneur individuel ou de micro-entrepreneur, cotisations, TVA le cas échéant). Chaque Maker est seul responsable de ses déclarations et paiements. L'Éditeur peut être tenu de communiquer certaines informations à l'administration fiscale dans les cas prévus par la loi et invite les Utilisateurs à consulter le site impots.gouv.fr pour connaître leurs obligations.
              </p>
            </Section>

            <Section title="Article 20 — Propriété intellectuelle">
              <p>
                La Plateforme (design, code, marque, logo, bases de données, contenus éditoriaux) est la propriété exclusive de l'Éditeur ou de ses concédants. Toute reproduction, représentation, adaptation ou exploitation non autorisée est interdite et constitue une contrefaçon. L'Utilisateur dispose d'un droit d'usage personnel, non exclusif et non cessible, pendant la durée de son inscription. Les droits sur les Contenus sont régis par l'article 13.
              </p>
            </Section>

            <Section title="Article 21 — Services payants">
              <p>
                Les packs de vœux et les options « Urgent » et « Prolongation » sont soumis aux Conditions Générales de Vente, accessibles à l'adresse <a href="/cgv" className="text-[#5B6BF5] hover:underline">wishmaker.fr/cgv</a>.
              </p>
            </Section>

            <Section title="Article 22 — Modification des CGU">
              <p>
                22.1. L'Éditeur peut modifier les CGU pour tenir compte d'évolutions légales, techniques ou du service. Les Utilisateurs sont informés par e-mail ou notification dans l'application au moins 30 jours avant l'entrée en vigueur des modifications substantielles.
              </p>
              <p>
                22.2. L'Utilisateur qui refuse les nouvelles CGU peut supprimer son compte avant leur entrée en vigueur. À défaut, la poursuite de l'utilisation vaut acceptation. Une nouvelle acceptation expresse peut être demandée.
              </p>
              <p>
                22.3. Les modifications imposées par la loi ou par une décision d'autorité peuvent s'appliquer immédiatement.
              </p>
            </Section>

            <Section title="Article 23 — Stipulations générales">
              <ul className="list-disc pl-5 flex flex-col gap-1.5">
                <li><strong className="font-semibold text-[#1A1A2E]">Intégralité.</strong> Les CGU, avec les documents cités à l'article 3.3, constituent l'accord complet entre l'Éditeur et l'Utilisateur.</li>
                <li><strong className="font-semibold text-[#1A1A2E]">Nullité partielle.</strong> Si une stipulation est déclarée nulle ou inapplicable, les autres restent en vigueur.</li>
                <li><strong className="font-semibold text-[#1A1A2E]">Non-renonciation.</strong> L'absence d'exercice d'un droit par l'Éditeur ne vaut pas renonciation.</li>
                <li><strong className="font-semibold text-[#1A1A2E]">Cession.</strong> L'Éditeur peut transférer ses droits et obligations à un successeur ; l'Utilisateur ne peut pas céder les siens.</li>
                <li><strong className="font-semibold text-[#1A1A2E]">Preuve.</strong> Les enregistrements informatiques de l'Éditeur, conservés dans des conditions raisonnables de sécurité, font foi sauf preuve contraire.</li>
                <li><strong className="font-semibold text-[#1A1A2E]">Force majeure.</strong> Aucune partie n'est responsable d'un manquement dû à un événement de force majeure au sens de l'article 1218 du Code civil.</li>
                <li><strong className="font-semibold text-[#1A1A2E]">Langue.</strong> Les CGU sont rédigées en français, qui prévaut sur toute traduction.</li>
              </ul>
            </Section>

            <Section title="Article 24 — Réclamations et médiation">
              <p>
                Toute réclamation peut être adressée à <a href="mailto:wm@wishmaker.fr" className="text-[#5B6BF5] hover:underline">wm@wishmaker.fr</a>. L'Éditeur répond dans un délai maximum de 15 jours ouvrés. Pour les différends qui l'opposent à un Consommateur, ce dernier peut recourir gratuitement à un médiateur de la consommation : le Centre de la Médiation de la Consommation de Conciliateurs de Justice (CM2C), 49 rue de Ponthieu, 75008 Paris, tél. 01 89 47 00 14, e-mail <a href="mailto:litiges@cm2c.net" className="text-[#5B6BF5] hover:underline">litiges@cm2c.net</a>, site internet : <a href="https://www.cm2c.net/declarer-un-litige.php" target="_blank" rel="noopener noreferrer" className="text-[#5B6BF5] hover:underline">https://www.cm2c.net/declarer-un-litige.php</a>.
              </p>
            </Section>

            <Section title="Article 25 — Droit applicable et juridiction compétente">
              <p>
                Les CGU sont soumises au droit français. En cas de litige, les parties recherchent d'abord une solution amiable. À défaut, le Consommateur peut saisir, à son choix, la juridiction du lieu où il demeurait lors de la conclusion du contrat ou de la survenance du fait dommageable, ou toute autre juridiction compétente en vertu de la loi. Pour les Utilisateurs agissant à titre professionnel et commerçants, les tribunaux d'Albi (81) sont seuls compétents.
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
              <button onClick={() => navigate('/cgv')} className="hover:text-[#5B6BF5] transition-colors">CGV</button>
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
