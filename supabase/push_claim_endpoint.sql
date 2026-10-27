-- Un appareil = un seul compte destinataire des notifications.
-- Retire le jeton push des AUTRES comptes (changement de compte, réinstallation)
-- puis l'inscrit pour l'utilisateur connecté.
create or replace function public.claim_push_endpoint(p_endpoint text, p_platform text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  delete from public.push_subscriptions
    where endpoint = p_endpoint and user_id <> auth.uid();
  insert into public.push_subscriptions (user_id, endpoint, platform)
    values (auth.uid(), p_endpoint, p_platform)
    on conflict (user_id, endpoint) do update set platform = excluded.platform;
end;
$$;

revoke all on function public.claim_push_endpoint(text, text) from public, anon;
grant execute on function public.claim_push_endpoint(text, text) to authenticated;

-- Nettoyage unique : l'app iOS n'est pas encore publiée, toutes les
-- inscriptions iOS existantes sont des appareils de test (elles se recréent
-- à la prochaine ouverture de l'app).
delete from public.push_subscriptions where platform = 'ios';
