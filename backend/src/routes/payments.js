const express = require('express');
const prisma = require('../prisma');
const authenticate = require('../middlewares/authenticate');

const router = express.Router();

router.use(authenticate);

// Record a Payment (Settle Up)
router.post('/', async (req, res) => {
    try {
        const { payeeId, amount, method, groupId } = req.body;
        const payerId = req.user.id; // The person logged in is paying

        if (!payeeId || !amount) {
            return res.status(400).json({ error: 'Payee and amount are required' });
        }

        if (payerId === payeeId) {
            return res.status(400).json({ error: 'Cannot pay yourself' });
        }

        // Usually settling up creates an "Expense" where payer pays payee
        // For simplicity we create a negative expense (payment) in the group
        // Or we record it in the Payments table, but to offset debts in the algorithm,
        // a Payment must be factored into standard simplifyDebts OR 
        // we just create a "Settle Up" Expense record.

        // Let's create an expense where Payer pays for Payee, so Payee owes Payer?
        // No, if I owe Alice $50 and I pay her $50, I am the payer, she is the payee.
        // That means I gave her $50. So it's as if I paid $50 for her.

        // Create a special expense for settling up
        const expense = await prisma.expense.create({
            data: {
                title: 'Payment',
                amount: parseFloat(amount),
                category: 'Payment',
                groupId: groupId, // Note: group context is needed, or we settle globally
                paidById: payerId,
                splitType: 'EXACT',
                splits: {
                    create: [
                        {
                            userId: payeeId,
                            amount: parseFloat(amount)
                        }
                    ]
                }
            }
        });

        res.status(201).json({ message: 'Settled up successfully', expense });
    } catch (error) {
        console.error('Error settling up:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
