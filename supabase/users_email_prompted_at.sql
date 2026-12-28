-- Mémorise la date à laquelle on a demandé à l'inscrit s'il veut recevoir les
-- e-mails (case à l'inscription ou fenêtre dans l'app), quelle que soit sa
-- réponse : la question n'est posée qu'une fois. L'accord lui-même reste dans
-- email_consent / email_consent_at.
-- Colonne privée : lisible seulement par son propriétaire via get_my_profile().
alter table public.users add column if not exists email_prompted_at timestamptz;
grant update (email_prompted_at) on table public.users to authenticated;
