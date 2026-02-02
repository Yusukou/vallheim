-- Ajouter le champ matchup_notes à la table builds pour stocker les descriptions détaillées
ALTER TABLE public.builds
ADD COLUMN IF NOT EXISTS matchup_notes TEXT;

-- Commenter la colonne pour documentation
COMMENT ON COLUMN public.builds.matchup_notes IS 'Description détaillée du matchup avec stratégies, playstyle et conseils';
