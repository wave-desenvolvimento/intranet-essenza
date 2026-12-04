-- Posts de Campanha passam a aceitar arquivos (ex.: PDF da tabela de códigos), como em Impressos. Tarefy #30101
insert into public.cms_fields (collection_id, name, slug, field_type, required, sort_order)
select id, 'Arquivos (PDF)', 'arquivos', 'file_array', false, 7
from public.cms_collections
where slug = 'posts-campanha'
on conflict (collection_id, slug) do nothing;
