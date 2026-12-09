-- Corrige a 20261209000002: parent_id sem qualificar era lido de "p" (sempre falso), bloqueando subpastas.
drop policy if exists "cms_folders_insert" on public.cms_folders;
drop policy if exists "cms_folders_update" on public.cms_folders;
create policy "cms_folders_insert" on public.cms_folders for insert to authenticated
  with check (
    public.can_manage_cms_page(auth.uid(), page_id, 'create')
    and (cms_folders.parent_id is null or exists (
      select 1 from public.cms_folders p where p.id = cms_folders.parent_id and p.page_id = cms_folders.page_id
    ))
  );
create policy "cms_folders_update" on public.cms_folders for update to authenticated
  using (public.can_manage_cms_page(auth.uid(), page_id, 'edit'))
  with check (
    public.can_manage_cms_page(auth.uid(), page_id, 'edit')
    and (cms_folders.parent_id is null or exists (
      select 1 from public.cms_folders p where p.id = cms_folders.parent_id and p.page_id = cms_folders.page_id
    ))
  );
