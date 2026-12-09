"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/permissions";

// Quem decide é o RLS (permissão do CMS ou da página da pasta); 42501 = recusado pela policy
type ActionResult = { error?: string; success?: boolean };
const NO_PERMISSION: ActionResult = { error: "Sem permissão" };

// === Types ===

export interface Folder {
  id: string;
  name: string;
  icon: string;
  cover_url: string | null;
  page_id: string;
  parent_id: string | null;
  collection_id: string | null;
  view_type: string | null;
  sort_order: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

// === Queries ===

// === Mutations ===

export async function createFolder(formData: FormData): Promise<ActionResult> {
  await requireAuth();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const pageId = formData.get("pageId") as string;
  const name = formData.get("name") as string;
  const parentId = formData.get("parentId") as string;
  const collectionId = formData.get("collectionId") as string;
  const icon = (formData.get("icon") as string) || "folder";
  const viewType = formData.get("viewType") as string;
  const coverUrl = formData.get("coverUrl") as string;

  if (!pageId || !name) return { error: "Nome e página são obrigatórios." };

  // Get next sort_order
  const { count } = await supabase
    .from("cms_folders")
    .select("*", { count: "exact", head: true })
    .eq("page_id", pageId)
    .eq(parentId ? "parent_id" : "page_id", parentId || pageId);

  const { error } = await supabase.from("cms_folders").insert({
    name,
    icon,
    cover_url: coverUrl || null,
    page_id: pageId,
    parent_id: parentId || null,
    collection_id: collectionId || null,
    view_type: viewType || null,
    sort_order: count || 0,
    created_by: user?.id,
  });

  if (error) return error.code === "42501" ? NO_PERMISSION : { error: "Erro ao criar pasta." };

  revalidatePath("/pagina");
  return { success: true };
}

export async function updateFolder(formData: FormData): Promise<ActionResult> {
  await requireAuth();

  const supabase = await createClient();
  const id = formData.get("id") as string;
  const name = formData.get("name") as string;
  const icon = formData.get("icon") as string;
  const collectionId = formData.get("collectionId") as string;
  const viewType = formData.get("viewType") as string;
  const coverUrl = formData.get("coverUrl") as string;

  if (!id || !name) return { error: "Dados inválidos." };

  const { data: updated, error } = await supabase
    .from("cms_folders")
    .update({
      name,
      icon: icon || "folder",
      cover_url: coverUrl || null,
      collection_id: collectionId || null,
      view_type: viewType || null,
    })
    .eq("id", id)
    .select("id");

  if (error) return { error: "Erro ao atualizar pasta." };
  if (!updated?.length) return NO_PERMISSION;

  revalidatePath("/pagina");
  return { success: true };
}

export async function deleteFolder(id: string): Promise<ActionResult> {
  await requireAuth();

  const supabase = await createClient();
  const { data: removed, error } = await supabase.from("cms_folders").delete().eq("id", id).select("id");
  if (error) return { error: "Erro ao remover pasta." };
  if (!removed?.length) return NO_PERMISSION;

  revalidatePath("/pagina");
  return { success: true };
}

export async function moveFolder(id: string, newParentId: string | null): Promise<ActionResult> {
  await requireAuth();

  // Prevent moving folder into itself or its children
  if (newParentId) {
    const supabase = await createClient();
    let checkId: string | null = newParentId;
    let depth = 0;
    while (checkId && depth < 20) {
      if (checkId === id) return { error: "Não é possível mover uma pasta para dentro de si mesma." };
      const { data } = await supabase
        .from("cms_folders")
        .select("parent_id")
        .eq("id", checkId)
        .single() as { data: { parent_id: string | null } | null };
      checkId = data?.parent_id || null;
      depth++;
    }
  }

  const supabase = await createClient();
  const { data: moved, error } = await supabase
    .from("cms_folders")
    .update({ parent_id: newParentId })
    .eq("id", id)
    .select("id");

  if (error) return { error: "Erro ao mover pasta." };
  if (!moved?.length) return NO_PERMISSION;

  revalidatePath("/pagina");
  return { success: true };
}

export async function moveItemsToFolder(itemIds: string[], folderId: string | null): Promise<ActionResult> {
  await requireAuth();

  const supabase = await createClient();
  const { data: moved, error } = await supabase
    .from("cms_items")
    .update({ folder_id: folderId })
    .in("id", itemIds)
    .select("id");

  if (error) return { error: "Erro ao mover itens." };
  if ((moved?.length ?? 0) < itemIds.length) return NO_PERMISSION;

  revalidatePath("/pagina");
  return { success: true };
}

