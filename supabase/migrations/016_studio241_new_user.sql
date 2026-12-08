-- ============================================================
-- 016: Studio 241 — un nouveau compte démarre avec les bonnes étapes
-- ============================================================
-- Même fonction que la migration 012, seule la liste d'étapes du
-- pipeline par défaut change (6 étapes Studio 241 au lieu des 8
-- d'origine). Les comptes existants ne sont pas modifiés.
-- À lancer AVANT de créer le compte Studio 241.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_team_id uuid;
begin
  insert into public.user_profiles (id, company_name)
  values (new.id, '')
  on conflict (id) do nothing;

  insert into public.teams (owner_id, name)
  values (new.id, coalesce(new.email, 'Mon espace'))
  returning id into v_team_id;

  insert into public.team_members (team_id, user_id, role)
  values (v_team_id, new.id, 'owner');

  update public.user_profiles
  set team_id = v_team_id
  where id = new.id;

  insert into public.pipelines (team_id, name, stages, is_default, position)
  values (
    v_team_id,
    'Prospection Studio 241',
    jsonb_build_array(
      jsonb_build_object('label', 'À contacter',  'color', '#64748b'),
      jsonb_build_object('label', 'Contacté',     'color', '#3b82f6'),
      jsonb_build_object('label', 'RDV fixé',     'color', '#8b5cf6'),
      jsonb_build_object('label', 'Devis envoyé', 'color', '#f59e0b'),
      jsonb_build_object('label', 'Gagné',        'color', '#10b981'),
      jsonb_build_object('label', 'Perdu',        'color', '#ef4444')
    ),
    true,
    0
  );

  return new;
end;
$$;
