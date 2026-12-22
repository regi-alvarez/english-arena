BEGIN;
-- NFC unifica acentos compuestos y descompuestos sin reescribir perfiles.
ALTER TABLE public.profiles DROP CONSTRAINT profiles_username_check,
  ADD CONSTRAINT profiles_username_check CHECK (
    normalize(username, NFC) COLLATE "C" ~ '^[A-Za-zÁÉÍÓÚÑÜáéíóúñü0-9_-]{3,24}$'
  );

-- Comparación independiente de la configuración regional de PostgreSQL.
CREATE UNIQUE INDEX profiles_username_normalized_key ON public.profiles
  (translate(normalize(username, NFC),
    'ABCDEFGHIJKLMNOPQRSTUVWXYZÁÉÍÓÚÑÜ',
    'abcdefghijklmnopqrstuvwxyzáéíóúñü') COLLATE "C");
COMMIT;
