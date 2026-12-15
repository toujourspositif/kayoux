-- LECTURE SEULE : aucune requête ne modifie ni ne supprime quoi que ce soit.
-- Supabase > SQL Editor : exécute-les UNE PAR UNE et copie-colle chaque résultat.
select table_name, column_name, data_type, is_nullable, column_default from information_schema.columns where table_schema = 'public' order by table_name, ordinal_position;
select c.relname as table_name, c.relrowsecurity as rls_active from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r' order by 1;
select tablename, policyname, cmd, roles, qual, with_check from pg_policies where schemaname = 'public' order by tablename, policyname;
select p.proname, pg_get_function_arguments(p.oid) as arguments, pg_get_functiondef(p.oid) as code from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' order by p.proname;
select conrelid::regclass as table_name, conname, pg_get_constraintdef(oid) as definition from pg_constraint where connamespace = 'public'::regnamespace order by 1, 2;
select event_object_table, trigger_name, event_manipulation, action_statement from information_schema.triggers where trigger_schema = 'public' order by 1, 2;
select table_name, view_definition from information_schema.views where table_schema = 'public';
select * from public.games order by sort;
