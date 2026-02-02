-- Create items table
CREATE TABLE IF NOT EXISTS public.items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  icon_url TEXT,
  stats JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create builds table
CREATE TABLE IF NOT EXISTS public.builds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  champion TEXT NOT NULL DEFAULT 'Jax',
  enemy_champion TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  items JSONB NOT NULL,
  runes TEXT,
  summoner_spells TEXT,
  skill_order TEXT,
  tips TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.builds ENABLE ROW LEVEL SECURITY;

-- Items policies: everyone can read, only authenticated users can write
CREATE POLICY "items_select_all" ON public.items FOR SELECT USING (true);
CREATE POLICY "items_insert_auth" ON public.items FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "items_update_auth" ON public.items FOR UPDATE TO authenticated USING (true);
CREATE POLICY "items_delete_auth" ON public.items FOR DELETE TO authenticated USING (true);

-- Builds policies: everyone can read, only creators can modify
CREATE POLICY "builds_select_all" ON public.builds FOR SELECT USING (true);
CREATE POLICY "builds_insert_auth" ON public.builds FOR INSERT TO authenticated WITH CHECK (auth.uid() = created_by);
CREATE POLICY "builds_update_own" ON public.builds FOR UPDATE TO authenticated USING (auth.uid() = created_by);
CREATE POLICY "builds_delete_own" ON public.builds FOR DELETE TO authenticated USING (auth.uid() = created_by);

-- Insert some starter items
INSERT INTO public.items (name, description, icon_url, stats) VALUES
('Trinity Force', 'Augmente tous les dégâts', '/placeholder.svg?height=64&width=64', '{"attack_damage": 40, "attack_speed": 30, "health": 200}'),
('Blade of the Ruined King', 'Vol de vie et dégâts actuels', '/placeholder.svg?height=64&width=64', '{"attack_damage": 40, "attack_speed": 25, "lifesteal": 8}'),
('Divine Sunderer', 'Pénétration d''armure', '/placeholder.svg?height=64&width=64', '{"attack_damage": 40, "health": 400, "ability_haste": 20}'),
('Sterak''s Gage', 'Bouclier et ténacité', '/placeholder.svg?height=64&width=64', '{"health": 450, "attack_damage": 50}'),
('Death''s Dance', 'Réduction de dégâts', '/placeholder.svg?height=64&width=64', '{"attack_damage": 55, "armor": 45, "ability_haste": 15}'),
('Plated Steelcaps', 'Armure contre AA', '/placeholder.svg?height=64&width=64', '{"armor": 20, "movement_speed": 45}');
