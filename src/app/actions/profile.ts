"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export type ProfileState = { error?: string; success?: string };

export async function updateProfileAction(
  _prev: ProfileState,
  formData: FormData
): Promise<ProfileState> {
  const user = await requireUser();

  const name = String(formData.get("name") ?? "").trim();
  const businessName = String(formData.get("businessName") ?? "").trim();

  if (!name) return { error: "Name is required." };

  await db.user.update({
    where: { id: user.id },
    data: { name, businessName: businessName || null },
  });

  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard");
  return { success: "Profile updated." };
}
