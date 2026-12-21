select json_build_object(
 'tables',(select json_agg(t) from (select c.relname as name,c.relrowsecurity as rls from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' order by c.relname)t),
 'columns',(select json_agg(t) from (select table_name,column_name,data_type,is_nullable,numeric_precision,numeric_scale from information_schema.columns where table_schema='public' order by table_name,ordinal_position)t),
 'constraints',(select json_agg(t) from (select cl.relname as table_name,co.conname as name,co.contype as type,pg_get_constraintdef(co.oid) as definition from pg_constraint co join pg_class cl on cl.oid=co.conrelid join pg_namespace n on n.oid=cl.relnamespace where n.nspname='public')t),
 'policies',(select json_agg(t) from (select tablename,policyname,roles,cmd,qual,with_check from pg_policies where schemaname='public')t),
 'indexes',(select json_agg(t) from (select tablename,indexname,indexdef from pg_indexes where schemaname='public')t),
 'functions',(select json_agg(t) from (select p.proname,n.nspname,p.prosecdef,p.proconfig,pg_get_functiondef(p.oid) as definition from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname in ('public','private') and p.prokind='f')t),
 'triggers',(select json_agg(t) from (select event_object_table,trigger_name,event_manipulation,action_statement from information_schema.triggers where trigger_schema='public')t),
 'migrations',(select json_agg(version order by version) from supabase_migrations.schema_migrations)
) as audit_schema;
