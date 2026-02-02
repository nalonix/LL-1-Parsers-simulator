import { EPSILON } from "./types.js";
import { computeSequenceFirst } from "./first.js";
export function generateParseTable(grammar, firstSets, followSets) {
    const table = new Map();
    const conflicts = [];
    for (const nt of grammar.nonTerminals) {
        table.set(nt, new Map());
    }
    for (const prod of grammar.productions) {
        const { left, right } = prod;
        const firstRight = computeSequenceFirst(right, firstSets);
        for (const terminal of firstRight) {
            if (terminal !== EPSILON) {
                addProductionToTable(table, left, terminal, prod, conflicts);
            }
        }
        if (firstRight.has(EPSILON)) {
            const followLeft = followSets.get(left);
            for (const terminal of followLeft) {
                addProductionToTable(table, left, terminal, prod, conflicts);
            }
        }
    }
    return { table, conflicts };
}
function addProductionToTable(table, nt, t, prod, conflicts) {
    const row = table.get(nt);
    if (row.has(t)) {
        const existing = row.get(t);
        if (existing !== prod) {
            // Check if this conflict is already recorded
            const existingConflict = conflicts.find(c => c.nonTerminal === nt && c.terminal === t);
            if (existingConflict) {
                if (!existingConflict.productions.includes(prod)) {
                    existingConflict.productions.push(prod);
                }
            }
            else {
                conflicts.push({
                    nonTerminal: nt,
                    terminal: t,
                    productions: [existing, prod]
                });
            }
        }
    }
    else {
        row.set(t, prod);
    }
}
