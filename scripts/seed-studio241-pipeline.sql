-- ============================================================
-- Studio 241 : étapes du suivi pour le compte de Meryne
-- ============================================================
-- Remplace les 8 étapes d'origine par les 6 étapes Studio 241 sur le
-- pipeline par défaut de SON équipe uniquement (les autres comptes,
-- comme Photopya, ne sont pas touchés), et renomme les étapes de ses
-- prospects existants pour qu'aucun ne se retrouve « orphelin ».
--
-- Avant de lancer : remplacer l'email ci-dessous par celui qui sert à
-- se connecter au CRM. Puis Supabase → SQL Editor → Run.
-- Ré-exécutable sans risque.

with me as (
  select t.id as team_id
  from public.teams t
  join auth.users u on u.id = t.owner_id
  where lower(u.email) = lower('EMAIL_DE_CONNEXION@exemple.com')
),
upd_pipeline as (
  update public.pipelines p
  set name = 'Prospection Studio 241',
      stages = '[
        {"label": "À contacter",  "color": "#64748b"},
        {"label": "Contacté",     "color": "#3b82f6"},
        {"label": "RDV fixé",     "color": "#8b5cf6"},
        {"label": "Devis envoyé", "color": "#f59e0b"},
        {"label": "Gagné",        "color": "#10b981"},
        {"label": "Perdu",        "color": "#ef4444"}
      ]'::jsonb
  from me
  where p.team_id = me.team_id and p.is_default
  returning p.id
)
update public.prospects pr
set stage = case pr.stage
  when 'Identifié'       then 'À contacter'
  when 'Premier contact' then 'Contacté'
  when 'Réponse reçue'   then 'Contacté'
  when 'En négociation'  then 'Devis envoyé'
  else pr.stage
end
where pr.pipeline_id in (select id from upd_pipeline)
  and pr.stage in ('Identifié', 'Premier contact', 'Réponse reçue', 'En négociation');

-- Vérification : doit afficher « Prospection Studio 241 » et 6 étapes.
select p.name, jsonb_array_length(p.stages) as nb_etapes
from public.pipelines p
join public.teams t on t.id = p.team_id
join auth.users u on u.id = t.owner_id
where lower(u.email) = lower('EMAIL_DE_CONNEXION@exemple.com') and p.is_default;
