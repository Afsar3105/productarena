
import "server-only";

import { createSupabaseServerClient } from "./supabase-server";

const OWNER_EMAIL = "meerjaafsar@gmail.com";

export async function getAdminUser() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const isOwner =
    user.email?.toLowerCase() === OWNER_EMAIL &&
    user.app_metadata?.role === "owner";

  if (!isOwner) {
    return null;
  }

  return user;
}
