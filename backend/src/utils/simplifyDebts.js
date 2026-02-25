/**
 * Simplifies a list of debts to minimize the number of transactions required.
 * @param {Array<{ debtor: string, creditor: string, amount: number }>} transactions
 * @returns {Array<{ debtor: string, creditor: string, amount: number }>} simplifiedTransactions
 */
function simplifyDebts(transactions) {
    // 1. Calculate net balances for each user
    const balances = {};

    transactions.forEach(({ debtor, creditor, amount }) => {
        if (!balances[debtor]) balances[debtor] = 0;
        if (!balances[creditor]) balances[creditor] = 0;

        balances[debtor] -= amount; // Debtor loses money
        balances[creditor] += amount; // Creditor gains money
    });

    // 2. Separate into debtors and creditors
    const debtors = [];
    const creditors = [];

    for (const [user, balance] of Object.entries(balances)) {
        if (balance < -0.01) {
            debtors.push({ user, amount: -balance });
        } else if (balance > 0.01) {
            creditors.push({ user, amount: balance });
        }
    }

    // Sort them descending to match largest debts with highest credits
    debtors.sort((a, b) => b.amount - a.amount);
    creditors.sort((a, b) => b.amount - a.amount);

    // 3. Match debtors and creditors
    const simplified = [];
    let d = 0; // Debtor index
    let c = 0; // Creditor index

    while (d < debtors.length && c < creditors.length) {
        const debtor = debtors[d];
        const creditor = creditors[c];

        const amount = Math.min(debtor.amount, creditor.amount);

        simplified.push({
            debtor: debtor.user,
            creditor: creditor.user,
            amount: parseFloat(amount.toFixed(2))
        });

        debtor.amount -= amount;
        creditor.amount -= amount;

        if (Math.abs(debtor.amount) < 0.01) d++;
        if (Math.abs(creditor.amount) < 0.01) c++;
    }

    return simplified;
}

module.exports = { simplifyDebts };
