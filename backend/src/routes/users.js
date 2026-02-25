const express = require('express');
const prisma = require('../prisma');
const authenticate = require('../middlewares/authenticate');

const router = express.Router();

router.use(authenticate);

// Get Current User Info
router.get('/me', async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true
            }
        });

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(user);
    } catch (error) {
        console.error('Error fetching user info:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
