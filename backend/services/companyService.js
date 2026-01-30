const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getDashboard = async (req, res) => {
    try {
        // Aggregates
        const totalExposure = await prisma.user.aggregate({
            _sum: { currentExposure: true },
            where: { role: 'AGENT' }
        });

        const highRiskCount = await prisma.user.count({
            where: {
                role: 'AGENT',
                codStatus: { in: ['HIGH_RISK', 'CRITICAL'] }
            }
        });

        res.json({
            totalExposure: totalExposure._sum.currentExposure || 0,
            highRiskAgents: highRiskCount,
            systemStatus: 'Operating Normal'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getAllAgents = async (req, res) => {
    try {
        const agents = await prisma.user.findMany({
            where: { role: 'AGENT' },
            select: {
                id: true,
                name: true,
                riskScore: true,
                codStatus: true,
                currentExposure: true,
                // Mocking trend for now, but could fetch from RiskLog
            }
        });

        const agentsWithTrend = agents.map(a => ({
            ...a,
            trend: a.riskScore > 80 ? 'Increasing' : (a.riskScore < 20 ? 'Decreasing' : 'Stable')
        }));

        res.json(agentsWithTrend);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
