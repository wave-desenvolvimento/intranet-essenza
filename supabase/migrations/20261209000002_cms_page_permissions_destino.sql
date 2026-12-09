-- Ajuste da 20261209000001: o destino também precisa ser da página do usuário.
-- Item só entra/vai para pasta de página que ele gerencia; pasta só fica dentro de pasta da mesma página.

drop policy if exists "cms_items_insert" on public.cms_items;
drop policy if exists "cms_items_update" on public.cms_items;
create policy "cms_items_insert" on public.cms_items for insert to authenticated
  with check (
    public.can_manage_cms_item(auth.uid(), collection_id, folder_id, 'create')
    and (folder_id is null or exists (
      select 1 from public.cms_folders f
      where f.id = folder_id and public.can_manage_cms_page(auth.uid(), f.page_id, 'create')
    ))
  );
create policy "cms_items_update" on public.cms_items for update to authenticated
  using (public.can_manage_cms_item(auth.uid(), collection_id, folder_id, 'edit'))
  with check (
    public.can_manage_cms_item(auth.uid(), collection_id, folder_id, 'edit')
    and (folder_id is null or exists (
      select 1 from public.cms_folders f
      where f.id = folder_id and public.can_manage_cms_page(auth.uid(), f.page_id, 'edit')
    ))
  );

drop policy if exists "cms_folders_insert" on public.cms_folders;
drop policy if exists "cms_folders_update" on public.cms_folders;
create policy "cms_folders_insert" on public.cms_folders for insert to authenticated
  with check (
    public.can_manage_cms_page(auth.uid(), page_id, 'create')
    and (parent_id is null or exists (
      select 1 from public.cms_folders p where p.id = parent_id and p.page_id = cms_folders.page_id
    ))
  );
create policy "cms_folders_update" on public.cms_folders for update to authenticated
  using (public.can_manage_cms_page(auth.uid(), page_id, 'edit'))
  with check (
    public.can_manage_cms_page(auth.uid(), page_id, 'edit')
    and (parent_id is null or exists (
      select 1 from public.cms_folders p where p.id = parent_id and p.page_id = cms_folders.page_id
    ))
  );
