/**
 * Seeds a demo account with sample invoices so buyers can log in
 * and see the product working immediately.
 *
 * Usage: npm run db:seed
 * Demo login: demo@invoiceflow.dev / demopass123
 */
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const db = new PrismaClient();

const DEMO_EMAIL = "demo@invoiceflow.dev";
const DEMO_PASSWORD = "demopass123";

function daysFromNow(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  const user = await db.user.upsert({
    where: { email: DEMO_EMAIL },
    update: {},
    create: {
      email: DEMO_EMAIL,
      name: "Demo User",
      businessName: "Demo Studio LLC",
      passwordHash,
      plan: "PRO",
    },
  });

  const existing = await db.invoice.count({ where: { userId: user.id } });
  if (existing > 0) {
    console.log("Demo data already present — skipping invoice creation.");
    return;
  }

  const year = new Date().getFullYear();
  const invoices = [
    {
      number: `INV-${year}-0001`,
      clientName: "Acme Inc.",
      clientEmail: "billing@acme.com",
      status: "PAID",
      notes: "Thanks for your business!",
      items: [
        { description: "Landing page design & build", quantity: 1, unitPriceCents: 120000 },
        { description: "Copywriting", quantity: 4, unitPriceCents: 7500 },
      ],
    },
    {
      number: `INV-${year}-0002`,
      clientName: "Globex Corporation",
      clientEmail: "ap@globex.com",
      status: "SENT",
      notes: null,
      items: [
        { description: "Monthly retainer — March", quantity: 1, unitPriceCents: 250000 },
      ],
    },
    {
      number: `INV-${year}-0003`,
      clientName: "Initech",
      clientEmail: null,
      status: "DRAFT",
      notes: "Waiting on final scope confirmation.",
      items: [
        { description: "API integration", quantity: 12, unitPriceCents: 9000 },
        { description: "QA & deployment", quantity: 3, unitPriceCents: 9000 },
      ],
    },
  ];

  for (const inv of invoices) {
    await db.invoice.create({
      data: {
        userId: user.id,
        number: inv.number,
        clientName: inv.clientName,
        clientEmail: inv.clientEmail,
        dueDate: daysFromNow(14),
        status: inv.status,
        notes: inv.notes,
        items: { create: inv.items },
      },
    });
  }

  console.log("Seeded demo account:");
  console.log(`  Email:    ${DEMO_EMAIL}`);
  console.log(`  Password: ${DEMO_PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
