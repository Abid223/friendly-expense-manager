const express = require('express');
const prisma = require('../prisma');
const authenticate = require('../middlewares/authenticate');

const router = express.Router();

router.use(authenticate);

// Add an Expense
router.post('/', async (req, res) => {
    try {
        const { title, amount, category, groupId, paidById, splitType, splits } = req.body;
        // splits = [{ userId: '...', amount: 50 }, ...]

        // Basic Validation
        if (!title || !amount || !groupId || !paidById || !splitType || !splits) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Use a transaction to ensure expense and splits are created atomically
        const result = await prisma.$transaction(async (tx) => {
            const expense = await tx.expense.create({
                data: {
                    title,
                    amount,
                    category,
                    groupId,
                    paidById,
                    splitType,
                    splits: {
                        create: splits.map(s => ({
                            userId: s.userId,
                            amount: s.amount
                        }))
                    }
                },
                include: {
                    splits: true,
                    paidBy: { select: { id: true, name: true } }
                }
            });
            return expense;
        });

        res.status(201).json(result);
    } catch (error) {
        console.error('Error adding expense:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get Expense Details
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const expense = await prisma.expense.findUnique({
            where: { id },
            include: {
                paidBy: { select: { id: true, name: true } },
                group: { select: { id: true, name: true, currency: true } },
                splits: {
                    include: {
                        user: { select: { id: true, name: true } }
                    }
                }
            }
        });

        if (!expense) {
            return res.status(404).json({ error: 'Expense not found' });
        }

        res.json(expense);
    } catch (error) {
        console.error('Error fetching expense:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Delete an Expense
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        await prisma.expense.delete({
            where: { id }
        });

        res.json({ message: 'Expense deleted successfully' });
    } catch (error) {
        console.error('Error deleting expense:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
