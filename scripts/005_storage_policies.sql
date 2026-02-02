-- Politiques de stockage pour les images d'items
-- À exécuter dans l'interface Supabase SQL Editor

-- IMPORTANT : D'abord, assurez-vous que le bucket existe
-- INSERT INTO storage.buckets (id, name, public) VALUES ('item-images', 'item-images', true);
-- (Ou créez-le manuellement dans l'interface Storage)

-- Politique pour permettre l'upload d'images (anonyme)
CREATE POLICY "item_images_insert_anon" ON storage.objects
FOR INSERT TO anon
WITH CHECK (bucket_id = 'item-images');

-- Politique pour permettre la lecture des images (public)
CREATE POLICY "item_images_select_public" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'item-images');

-- Politique pour permettre la mise à jour des images (authenticated)
CREATE POLICY "item_images_update_auth" ON storage.objects
FOR UPDATE TO authenticated
USING (bucket_id = 'item-images');

-- Politique pour permettre la suppression des images (authenticated)
CREATE POLICY "item_images_delete_auth" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'item-images');