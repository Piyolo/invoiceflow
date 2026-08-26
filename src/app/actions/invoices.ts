"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { FREE_MONTHLY_INVOICE_LIMIT, monthStart } from "@/lib/format";

export type InvoiceFormState = { error?: string };

function parseItems(formData: FormData) {
  const descriptions = formData.getAll("description").map(String);
  const quantities = formData.getAll("quantity").map((v) => Number(v));
  const unitPrices = formData.getAll("unitPrice").map((v) => Number(v));

  const items: {
    description: string;
    quantity: number;
    unitPriceCents: number;
  }[] = [];

  for (let i = 0; i < descriptions.length; i++) {
    const description = descriptions[i].trim();
    const quantity = quantities[i];
    const unitPrice = unitPrices[i];
    if (!description) continue;
    if (
      !Number.isFinite(quantity) ||
      quantity <= 0 ||
      !Number.isFinite(unitPrice) ||
      unitPrice < 0
    ) {
      throw new Error(
        "Each line item needs a quantity and unit price greater than or equal to 0."
      );
    }
    items.push({
      description,
      quantity,
      unitPriceCents: Math.round(unitPrice * 100),
    });
  }

  if (items.length === 0) {
    throw new Error("Add at least one line item.");
  }
  return items;
}

export async function createInvoiceAction(
  _prev: InvoiceFormState,
  formData: FormData
): Promise<InvoiceFormState> {
  const user = await requireUser();

  const clientName = String(formData.get("clientName") ?? "").trim();
  const clientEmail = String(formData.get("clientEmail") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();
  const dueDateRaw = String(formData.get("dueDate") ?? "");
  const dueDate = new Date(dueDateRaw);

  if (!clientName) return { error: "Client name is required." };
  if (!dueDateRaw || isNaN(dueDate.getTime()))
    return { error: "Please pick a valid due date." };

  let items;
  try {
    items = parseItems(formData);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Invalid line items." };
  }

  if (user.plan === "FREE") {
    const thisMonth = await db.invoice.count({
      where: { userId: user.id, createdAt: { gte: monthStart() } },
    });
    if (thisMonth >= FREE_MONTHLY_INVOICE_LIMIT) {
      return {
        error: `Free plan is limited to ${FREE_MONTHLY_INVOICE_LIMIT} invoices per month. Upgrade to Pro for unlimited invoices.`,
      };
    }
  }

  const count = await db.invoice.count({ where: { userId: user.id } });
  const number = `INV-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;

  await db.invoice.create({
    data: {
      userId: user.id,
      number,
      clientName,
      clientEmail: clientEmail || null,
      dueDate,
      notes: notes || null,
      status: "DRAFT",
      items: { create: items },
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/invoices");
  redirect("/dashboard/invoices?created=1");
}

export async function setInvoiceStatusAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");

  if (!["DRAFT", "SENT", "PAID"].includes(status)) return;

  await db.invoice.updateMany({
    where: { id, userId: user.id },
    data: { status },
  });

  revalidatePath("/dashboard/invoices");
  revalidatePath(`/dashboard/invoices/${id}`);
}

export async function deleteInvoiceAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");

  await db.invoice.deleteMany({ where: { id, userId: user.id } });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/invoices");
}
