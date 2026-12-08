-- ============================================================
-- 015: Studio 241 — canaux et types d'échange adaptés au Gabon
-- ============================================================
-- À coller dans Supabase → SQL Editor → Run, AVANT d'importer le
-- fichier de prospects (qui utilise le canal « WhatsApp »).
-- Sans risque : n'efface rien, ne fait qu'ajouter des valeurs.

alter type public.prospecting_channel add value if not exists 'WhatsApp';
alter type public.prospecting_channel add value if not exists 'Recommandation';
alter type public.prospecting_channel add value if not exists 'Événement';

alter type public.interaction_type add value if not exists 'WhatsApp';
alter type public.interaction_type add value if not exists 'Visite';

-- Valeurs par défaut côté base alignées sur l'application.
alter table public.prospects alter column currency set default 'XAF';
alter table public.prospects alter column country  set default 'Gabon';
alter table public.prospects alter column stage    set default 'À contacter';
