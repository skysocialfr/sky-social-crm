-- ============================================================
-- 017: Studio 241 — Top 20 de la semaine, étages, offre, maquettes
-- ============================================================
-- À coller dans Supabase → SQL Editor → Run AVANT de mettre en ligne
-- la version du CRM qui s'en sert (sinon l'enregistrement d'un
-- prospect échoue). N'efface rien.

alter table public.prospects
  add column if not exists tier          text,     -- '1' PME haut de gamme · '2' Grand compte · '3' Institution · 'P' Partenaire
  add column if not exists score         int,      -- note de tri sur 100
  add column if not exists focus_rank    int,      -- rang dans le Top 20 de la semaine (vide = hors Top 20)
  add column if not exists offer         text,     -- offre à proposer
  add column if not exists mockup_status text,     -- maquette de site : À préparer · Envoyée · Vue · Validée
  add column if not exists mockup_url    text;     -- lien vers la maquette

alter table public.prospects drop constraint if exists prospects_tier_check;
alter table public.prospects add constraint prospects_tier_check
  check (tier is null or tier in ('1', '2', '3', 'P'));

alter table public.prospects drop constraint if exists prospects_mockup_status_check;
alter table public.prospects add constraint prospects_mockup_status_check
  check (mockup_status is null or mockup_status in ('À préparer', 'Envoyée', 'Vue', 'Validée'));

create index if not exists idx_prospects_focus_rank on public.prospects(focus_rank) where focus_rank is not null;
