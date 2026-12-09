-- Permissão por página do CMS: quem tem <pagina>.create/edit (ex.: Corporativo) grava itens e pastas
-- daquela página sem precisar do módulo CMS inteiro. Páginas não têm "delete": excluir vale como "edit".

create or replace function public.cms_page_action(_action text)
returns text language sql immutable as $$
  select case when _action = 'delete' then 'edit' else _action end;
$$;

create or replace function public.can_manage_cms_page(_user_id uuid, _page_id uuid, _action text)
returns boolean language sql stable security definer set search_path = public as $$
  select public.has_permission(_user_id, 'cms', _action)
    or exists (
      select 1 from public.cms_pages p
      where p.id = _page_id
        and public.has_permission(_user_id, p.slug, public.cms_page_action(_action))
    );
$$;

-- Item: vale a página ligada à coleção do item ou a página da pasta onde ele está
create or replace function public.can_manage_cms_item(_user_id uuid, _collection_id uuid, _folder_id uuid, _action text)
returns boolean language sql stable security definer set search_path = public as $$
  select public.has_permission(_user_id, 'cms', _action)
    or exists (
      select 1 from public.cms_page_collections pc
      join public.cms_pages p on p.id = pc.page_id
      where pc.collection_id = _collection_id
        and public.has_permission(_user_id, p.slug, public.cms_page_action(_action))
    )
    or exists (
      select 1 from public.cms_folders f
      where f.id = _folder_id
        and public.can_manage_cms_page(_user_id, f.page_id, _action)
    );
$$;

drop policy if exists "cms_items_insert" on public.cms_items;
drop policy if exists "cms_items_update" on public.cms_items;
drop policy if exists "cms_items_delete" on public.cms_items;
create policy "cms_items_insert" on public.cms_items for insert to authenticated
  with check (public.can_manage_cms_item(auth.uid(), collection_id, folder_id, 'create'));
create policy "cms_items_update" on public.cms_items for update to authenticated
  using (public.can_manage_cms_item(auth.uid(), collection_id, folder_id, 'edit'))
  with check (public.can_manage_cms_item(auth.uid(), collection_id, folder_id, 'edit'));
create policy "cms_items_delete" on public.cms_items for delete to authenticated
  using (public.can_manage_cms_item(auth.uid(), collection_id, folder_id, 'delete'));

drop policy if exists "cms_folders_insert" on public.cms_folders;
drop policy if exists "cms_folders_update" on public.cms_folders;
drop policy if exists "cms_folders_delete" on public.cms_folders;
create policy "cms_folders_insert" on public.cms_folders for insert to authenticated
  with check (public.can_manage_cms_page(auth.uid(), page_id, 'create'));
create policy "cms_folders_update" on public.cms_folders for update to authenticated
  using (public.can_manage_cms_page(auth.uid(), page_id, 'edit'))
  with check (public.can_manage_cms_page(auth.uid(), page_id, 'edit'));
create policy "cms_folders_delete" on public.cms_folders for delete to authenticated
  using (public.can_manage_cms_page(auth.uid(), page_id, 'delete'));
