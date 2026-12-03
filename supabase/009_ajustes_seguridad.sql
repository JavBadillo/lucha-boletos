-- LuchaBoletos: ajustes de seguridad antes de publicar.
-- Principio: cada rol solo tiene los permisos que realmente necesita.

-- 1) Quita permisos que Supabase agrega por defecto y que la página no usa:
--    TRUNCATE (vaciar tablas), TRIGGER (crear disparadores) y REFERENCES.
revoke truncate, trigger, references
  on all tables in schema public
  from anon, authenticated;

-- 2) Que las tablas que se creen en el futuro tampoco los reciban.
alter default privileges for role postgres in schema public
  revoke truncate, trigger, references on tables from anon, authenticated;

-- 3) handle_new_user solo debe ejecutarse como disparador al registrarse,
--    nunca llamada directamente.
revoke execute on function public.handle_new_user()
  from public, anon, authenticated;

-- 4) rls_auto_enable (creada por Supabase para activar RLS en tablas nuevas)
--    funciona sola; nadie necesita llamarla desde la página.
revoke execute on function public.rls_auto_enable()
  from public, anon, authenticated;