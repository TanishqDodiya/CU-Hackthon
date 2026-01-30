const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const prisma = new PrismaClient();

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!(email && password)) {
            return res.status(400).send('All input is required');
        }

        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (user && (await bcrypt.compare(password, user.password))) {
            const token = jwt.sign(
                { user_id: user.id, email: user.email, role: user.role, name: user.name },
                process.env.JWT_SECRET || 'secret_key',
                {
                    expiresIn: '24h',
                }
            );

            return res.status(200).json({
                user_id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                assigned_area: user.assignedArea,
                status: user.status,
                token,
            });
        }
        return res.status(400).send('Invalid Credentials');
    } catch (err) {
        console.log(err);
        return res.status(500).send('Internal Server Error');
    }
};
