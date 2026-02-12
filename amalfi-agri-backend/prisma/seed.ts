import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const tenant = await prisma.tenant.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: { id: '00000000-0000-0000-0000-000000000001', name: 'Amalfi Demo' },
  });

  const passwordHash = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { tenantId_email: { tenantId: tenant.id, email: 'owner@amalfi.local' } },
    update: {},
    create: {
      tenantId: tenant.id,
      email: 'owner@amalfi.local',
      name: 'Owner Demo',
      role: Role.OWNER,
      passwordHash,
    },
  });
}

main().finally(() => prisma.$disconnect());
