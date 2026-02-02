-- Mise à jour du schéma de la table builds pour correspondre à la structure utilisée
ALTER TABLE public.builds DROP COLUMN IF EXISTS early_items;
ALTER TABLE public.builds DROP COLUMN IF EXISTS mid_items;
ALTER TABLE public.builds DROP COLUMN IF EXISTS late_items;
ALTER TABLE public.builds DROP COLUMN IF EXISTS situational_items;
ALTER TABLE public.builds DROP COLUMN IF EXISTS runes;
ALTER TABLE public.builds DROP COLUMN IF EXISTS summoners;
ALTER TABLE public.builds DROP COLUMN IF EXISTS skill_order;

-- Ajouter la colonne items en JSONB si elle n'existe pas
ALTER TABLE public.builds ADD COLUMN IF NOT EXISTS items JSONB DEFAULT '{"mainBuild": [], "situationalItems": []}'::jsonb;

-- Changer tips en text[] si ce n'est pas déjà le cas
ALTER TABLE public.builds DROP COLUMN IF EXISTS tips;
ALTER TABLE public.builds ADD COLUMN tips TEXT[] DEFAULT '{}';

-- Mettre à jour la description pour stocker l'URL de l'image du champion
COMMENT ON COLUMN public.builds.description IS 'URL de l''image du champion adverse';
