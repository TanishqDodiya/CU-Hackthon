const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getDashboard = async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Get all agents
        const agents = await prisma.user.findMany({
            where: { role: 'AGENT' },
            select: {
                id: true,
                name: true,
                codStatus: true,
                assignedArea: true,
                currentExposure: true // This effectively acts as "Pending Cash" roughly
            }
        });

        // For each agent, get deposits today
        const dashboardData = await Promise.all(agents.map(async (agent) => {
            const depositsToday = await prisma.codLedger.aggregate({
                where: {
                    agentId: agent.id,
                    status: 'DEPOSITED',
                    depositTime: {
                        gte: today
                    }
                },
                _sum: {
                    amount: true
                }
            });

            // Calculate any delays (Mock: find oldest pending order)
            const oldestPending = await prisma.codLedger.findFirst({
                where: {
                    agentId: agent.id,
                    status: 'PENDING_DEPOSIT'
                },
                orderBy: {
                    collectionTime: 'asc'
                }
            });

            let delayText = "None";
            if (oldestPending) {
                const diffHours = Math.abs(new Date() - new Date(oldestPending.collectionTime)) / 36e5;
                if (diffHours > 24) delayText = `${Math.floor(diffHours)} hrs`;
            }

            return {
                id: agent.id,
                name: agent.name,
                area: agent.assignedArea,
                depositedToday: depositsToday._sum.amount || 0,
                pendingCash: agent.currentExposure,
                delay: delayText,
                status: agent.codStatus
            };
        }));

        res.json({
            date: today.toDateString(),
            agents: dashboardData
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.depositCash = async (req, res) => {
    const { agentId, amount } = req.body;

    if (!agentId || !amount) return res.status(400).send("Missing fields");

    try {
        // 1. Log Transaction
        await prisma.codLedger.create({
            data: {
                orderId: `DEP-${Date.now()}`, // Fake order ID for deposit
                agentId: agentId,
                amount: parseFloat(amount),
                status: 'DEPOSITED',
                collectionTime: new Date(), // Technicallly instant
                depositTime: new Date()
            }
        });

        // 2. Reduce Exposure
        const agent = await prisma.user.findUnique({ where: { id: agentId } });
        const newExposure = Math.max(0, agent.currentExposure - amount);

        // 3. Update Agent (and potentially improve Risk Score - simplified logic)
        // Decreasing risk score slightly on deposit
        const newRisk = Math.max(0, agent.riskScore - 5);

        // Status Recalculation (Simple Policy Engine)
        let newStatus = 'ALLOWED';
        if (newRisk > 85) newStatus = 'CRITICAL';
        else if (newRisk > 70) newStatus = 'HIGH_RISK';
        else if (newRisk > 50) newStatus = 'LIMITED';

        await prisma.user.update({
            where: { id: agentId },
            data: {
                currentExposure: newExposure,
                riskScore: newRisk,
                codStatus: newStatus
            }
        });

        res.json({ message: "Deposit successful", newBalance: newExposure });

    } catch (err) {
        console.error(err);
        res.status(500).send("Error processing deposit");
    }
};
