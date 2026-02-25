const express = require('express');
const prisma = require('../prisma');
const authenticate = require('../middlewares/authenticate');

const router = express.Router();

router.use(authenticate);

// Create Group
router.post('/', async (req, res) => {
    try {
        const { name, description, currency } = req.body;
        const userId = req.user.id;

        const group = await prisma.group.create({
            data: {
                name,
                description,
                currency,
                members: {
                    create: {
                        userId
                    }
                }
            },
            include: {
                members: {
                    include: {
                        user: { select: { id: true, name: true, email: true } }
                    }
                }
            }
        });

        res.status(201).json(group);
    } catch (error) {
        console.error('Error creating group:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get User's Groups
router.get('/', async (req, res) => {
    try {
        const userId = req.user.id;

        const groups = await prisma.group.findMany({
            where: {
                members: {
                    some: { userId }
                }
            },
            include: {
                members: {
                    include: {
                        user: { select: { id: true, name: true, email: true } }
                    }
                }
            }
        });

        res.json(groups);
    } catch (error) {
        console.error('Error fetching groups:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get Single Group
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const group = await prisma.group.findUnique({
            where: { id },
            include: {
                members: {
                    include: {
                        user: { select: { id: true, name: true, email: true } }
                    }
                },
                expenses: {
                    include: {
                        paidBy: { select: { id: true, name: true } }
                    },
                    orderBy: { date: 'desc' }
                }
            }
        });

        if (!group) {
            return res.status(404).json({ error: 'Group not found' });
        }

        const isMember = group.members.some(member => member.userId === userId);
        if (!isMember) {
            return res.status(403).json({ error: 'Access denied' });
        }

        res.json(group);
    } catch (error) {
        console.error('Error fetching group:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Add member to group
router.post('/:id/members', async (req, res) => {
    try {
        const { id } = req.params;
        const { email } = req.body;
        const currentUserId = req.user.id;

        // Verify current user is in group
        const group = await prisma.group.findUnique({
            where: { id },
            include: { members: true }
        });

        if (!group) {
            return res.status(404).json({ error: 'Group not found' });
        }

        const isMember = group.members.some(m => m.userId === currentUserId);
        if (!isMember) {
            return res.status(403).json({ error: 'Access denied' });
        }

        // Find the user to add
        const userToAdd = await prisma.user.findUnique({ where: { email } });
        if (!userToAdd) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Check if already member
        const alreadyMember = group.members.some(m => m.userId === userToAdd.id);
        if (alreadyMember) {
            return res.status(400).json({ error: 'User is already a member' });
        }

        // Add member
        await prisma.groupMember.create({
            data: {
                groupId: id,
                userId: userToAdd.id
            }
        });

        res.status(201).json({ message: 'Member added successfully' });
    } catch (error) {
        console.error('Error adding member:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get Simplified Balances for a Group
router.get('/:id/balances', async (req, res) => {
    try {
        const { id } = req.params;
        const { simplifyDebts } = require('../utils/simplifyDebts');

        const expenses = await prisma.expense.findMany({
            where: { groupId: id },
            include: { splits: true }
        });

        const transactions = [];

        expenses.forEach(exp => {
            exp.splits.forEach(split => {
                if (split.userId !== exp.paidById) {
                    transactions.push({
                        debtor: split.userId,
                        creditor: exp.paidById,
                        amount: split.amount
                    });
                }
            });
        });

        const simplified = simplifyDebts(transactions);

        res.json({
            originalTransactionsCount: transactions.length,
            simplifiedTransactionsCount: simplified.length,
            balances: simplified
        });
    } catch (error) {
        console.error('Error calculating balances:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
