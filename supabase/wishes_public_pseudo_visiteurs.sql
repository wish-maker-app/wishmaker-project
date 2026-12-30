-- Visiteurs sans compte : pseudo uniquement (ni prénom, ni nom, ni photo).
-- « prenom » contient alors le pseudo : les versions de l'app déjà installées,
-- qui affichent ce champ, montrent donc le pseudo sans mise à jour.
begin;

-- CREATE OR REPLACE VIEW efface les options de la vue : on les garde de côté.
create temp table _vue_options on commit drop as
  select reloptions from pg_class where oid = 'public.wishes_public'::regclass;

create or replace view public.wishes_public as
select
  w.id, w.wisher_id, w.titre, w.description, w.statut,
  w.is_sponsored, w.is_urgent, w.is_extended, w.urgent_until,
  w.created_at, w.expires_at,
  w.type_recompense, w.montant_recompense, w.description_recompense,
  w.maker_id, w.ville, w.quartier, w.code_postal, w.category_id,
  w.marked_realized_at, w.marked_realized_by,
  w.prestation_type, w.prestation_montant,
  w.latitude + (150.0::double precision + fuzzy_unit(w.id::text, 'rad'::text) * 150.0::double precision)
    * cos(fuzzy_unit(w.id::text, 'ang'::text) * 2::double precision * pi())
    / 111320.0::double precision as latitude,
  w.longitude + (150.0::double precision + fuzzy_unit(w.id::text, 'rad'::text) * 150.0::double precision)
    * sin(fuzzy_unit(w.id::text, 'ang'::text) * 2::double precision * pi())
    / (111320.0::double precision * cos(radians(w.latitude))) as longitude,
  coalesce((select jsonb_agg(jsonb_build_object('url', wi.url, 'is_cover', wi.is_cover))
            from wish_images wi where wi.wish_id = w.id), '[]'::jsonb) as wish_images,
  coalesce((select jsonb_agg(jsonb_build_object('tag', wt.tag))
            from wish_tags wt where wt.wish_id = w.id), '[]'::jsonb) as wish_tags,
  coalesce((select jsonb_agg(jsonb_build_object('tag_id', wtl.tag_id))
            from wish_tag_links wtl where wtl.wish_id = w.id), '[]'::jsonb) as wish_tag_links,
  (select jsonb_build_object('slug', c.slug)
   from categories c where c.id = w.category_id) as category,
  (select jsonb_build_object(
      'id', u.id,
      'prenom', case when auth.role() = 'anon' then coalesce(u.pseudo, 'Un wisher') else u.prenom end,
      'nom', case when auth.role() = 'anon' then null else u.nom end,
      'pseudo', u.pseudo,
      'type_compte', u.type_compte,
      'rating', u.rating,
      'is_online', u.is_online,
      'avatar_url', case when auth.role() = 'anon' then null else u.avatar_url end)
   from users u where u.id = w.wisher_id) as wisher
from wishes w;

do $$
declare opts text;
begin
  select array_to_string(reloptions, ', ') into opts from _vue_options;
  if opts is not null and opts <> '' then
    execute format('alter view public.wishes_public set (%s)', opts);
  end if;
end $$;

commit;
