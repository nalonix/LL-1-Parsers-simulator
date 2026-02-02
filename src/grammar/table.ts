import { Symbol, Production, Grammar, EPSILON, END_SYMBOL } from "./types.js";
import { FirstSets, computeSequenceFirst } from "./first.js";
import { FollowSets } from "./follow.js";

export type ParseTable = Map<Symbol, Map<Symbol, Production>>;

export interface TableConflict {
    nonTerminal: Symbol;
    terminal: Symbol;
    productions: Production[];
}

export function generateParseTable(
    grammar: Grammar,
    firstSets: FirstSets,
    followSets: FollowSets
): { table: ParseTable; conflicts: TableConflict[] } {
    const table: ParseTable = new Map();
    const conflicts: TableConflict[] = [];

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
            const followLeft = followSets.get(left)!;
            for (const terminal of followLeft) {
                addProductionToTable(table, left, terminal, prod, conflicts);
            }
        }
    }

    return { table, conflicts };
}

function addProductionToTable(
    table: ParseTable,
    nt: Symbol,
    t: Symbol,
    prod: Production,
    conflicts: TableConflict[]
) {
    const row = table.get(nt)!;
    if (row.has(t)) {
        const existing = row.get(t)!;
        if (existing !== prod) {
            // Check if this conflict is already recorded
            const existingConflict = conflicts.find(c => c.nonTerminal === nt && c.terminal === t);
            if (existingConflict) {
                if (!existingConflict.productions.includes(prod)) {
                    existingConflict.productions.push(prod);
                }
            } else {
                conflicts.push({
                    nonTerminal: nt,
                    terminal: t,
                    productions: [existing, prod]
                });
            }
        }
    } else {
        row.set(t, prod);
    }
}
