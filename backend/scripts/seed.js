const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding database...');

    // Password for all users: "password123"
    const hashedPassword = await bcrypt.hash('password123', 10);

    // 1. Company Manager
    const boss = await prisma.user.upsert({
        where: { email: 'boss@company.com' },
        update: {},
        create: {
            email: 'boss@company.com',
            name: 'Big Boss',
            password: hashedPassword,
            role: 'COMPANY_MANAGER',
            status: 'ACTIVE'
        },
    });

    // 2. Warehouse Manager
    const warehouse = await prisma.user.upsert({
        where: { email: 'warehouse@hub.com' },
        update: {},
        create: {
            email: 'warehouse@hub.com',
            name: 'Warehouse Keeper',
            password: hashedPassword,
            role: 'WAREHOUSE_MANAGER',
            status: 'ACTIVE',
            assignedArea: 'Central Hub'
        },
    });

    // 3. Agents
    const agents = [
        { name: 'Agent Smith', email: 'agent.smith@logistics.com', area: 'Downtown', risk: 10, codStatus: 'ALLOWED' },
        { name: 'Agent Doe', email: 'agent.doe@logistics.com', area: 'Uptown', risk: 60, codStatus: 'LIMITED' },
        { name: 'Agent Risk', email: 'agent.risk@logistics.com', area: 'Suburbs', risk: 85, codStatus: 'HIGH_RISK' },
        { name: 'Agent Critical', email: 'agent.critical@logistics.com', area: 'Remote', risk: 95, codStatus: 'CRITICAL' },
    ];

    for (const agent of agents) {
        await prisma.user.upsert({
            where: { email: agent.email },
            update: {},
            create: {
                email: agent.email,
                name: agent.name,
                password: hashedPassword,
                role: 'AGENT',
                status: 'ACTIVE',
                assignedArea: agent.area,
                riskScore: agent.risk,
                codStatus: agent.codStatus,
                dailyLimit: agent.risk > 80 ? 5000 : (agent.risk > 50 ? 20000 : 50000),
                currentExposure: 0
            },
        });
    }

    console.log('Seeding completed.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
