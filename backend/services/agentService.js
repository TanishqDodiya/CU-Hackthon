const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getDashboard = async (req, res) => {
    try {
        const agentId = req.user.user_id;

        // Fetch Agent Details
        const agent = await prisma.user.findUnique({
            where: { id: agentId },
            include: {
                transactions: {
                    orderBy: { createdAt: 'desc' },
                    take: 5 // Last 5 transactions for preview
                }
            }
        });

        if (!agent) {
            return res.status(404).json({ message: 'Agent not found' });
        }

        // Calculate Pending Collections (Mock logic for demo mostly, but using ledger)
        // In real system, this would sum up delivered-but-not-deposited orders
        const pendingTransactions = await prisma.codLedger.groupBy({
            by: ['agentId'],
            where: {
                agentId: agentId,
                status: 'PENDING_DEPOSIT'
            },
            _sum: {
                amount: true
            }
        });

        const pendingAmount = pendingTransactions.length > 0 ? pendingTransactions[0]._sum.amount : 0;

        // Last Deposit Time
        const lastDeposit = await prisma.codLedger.findFirst({
            where: {
                agentId: agentId,
                status: 'DEPOSITED'
            },
            orderBy: {
                depositTime: 'desc'
            }
        });

        // Formatting Date
        const formatTime = (date) => {
            if (!date) return 'No deposits yet';
            return new Date(date).toLocaleString('en-US', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                timeZoneName: 'short'
            });
        };

        res.json({
            agentName: agent.name,
            status: agent.codStatus,
            riskScore: agent.riskScore,
            dailyLimit: agent.dailyLimit,
            currentExposure: agent.currentExposure, // or calculated pendingAmount
            pendingCollections: pendingAmount,
            lastDepositTime: formatTime(lastDeposit?.depositTime),
            reason: generateReason(agent.codStatus, agent.riskScore, pendingAmount),
            recentActivity: agent.transactions.map(t => ({
                id: t.id,
                amount: t.amount,
                status: t.status,
                time: formatTime(t.createdAt)
            }))
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

function generateReason(status, score, pending) {
    if (status === 'CRITICAL') return 'Critical Risk! Immediate deposit required. Limit slashed.';
    if (status === 'HIGH_RISK') return 'High Risk detected due to delays. Please deposit cash.';
    if (status === 'LIMITED') return 'Limit reduced based on recent activity.';
    return 'Good standing. Keep it up!';
}
