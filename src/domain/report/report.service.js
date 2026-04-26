export function calcMonthSummary(items) {
    const income = items
        .filter((item) => item.type === 'income')
        .reduce((sum, item) => sum + item.amount, 0);
    const expense = items
        .filter((item) => item.type === 'expense')
        .reduce((sum, item) => sum + item.amount, 0);
    return {
        income,
        expense,
        balance: income - expense,
    };
}
export function calcCategoryExpenseRanking(items) {
    const map = new Map();
    items
        .filter((item) => item.type === 'expense')
        .forEach((item) => {
        map.set(item.categoryId, (map.get(item.categoryId) ?? 0) + item.amount);
    });
    return [...map.entries()]
        .map(([categoryId, amount]) => ({ categoryId, amount }))
        .sort((a, b) => b.amount - a.amount);
}
//# sourceMappingURL=report.service.js.map