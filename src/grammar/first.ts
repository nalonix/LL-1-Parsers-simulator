import { Symbol, Grammar, EPSILON } from "./types.js";

export type FirstSets = Map<Symbol, Set<Symbol>>;

export function computeFirstSets(grammar: Grammar): FirstSets {
    const firstSets: FirstSets = new Map();

    // Initialize
    for (const nt of grammar.nonTerminals) {
        firstSets.set(nt, new Set());
    }
    for (const t of grammar.terminals) {
        firstSets.set(t, new Set([t]));
    }
    firstSets.set(EPSILON, new Set([EPSILON]));

    let changed = true;
    while (changed) {
        changed = false;
        for (const prod of grammar.productions) {
            const { left, right } = prod;
            const currentFirst = firstSets.get(left)!;
            const beforeSize = currentFirst.size;

            if (right.length === 0) {
                currentFirst.add(EPSILON);
            } else {
                let allDeriveEpsilon = true;
                for (const symbol of right) {
                    const symbolFirst = firstSets.get(symbol) || (grammar.terminals.has(symbol) ? new Set([symbol]) : new Set());

                    for (const s of symbolFirst) {
                        if (s !== EPSILON) {
                            currentFirst.add(s);
                        }
                    }

                    if (!symbolFirst.has(EPSILON)) {
                        allDeriveEpsilon = false;
                        break;
                    }
                }
                if (allDeriveEpsilon) {
                    currentFirst.add(EPSILON);
                }
            }

            if (currentFirst.size !== beforeSize) {
                changed = true;
            }
        }
    }

    return firstSets;
}

export function computeSequenceFirst(sequence: Symbol[], firstSets: FirstSets): Set<Symbol> {
    const result = new Set<Symbol>();
    if (sequence.length === 0) {
        result.add(EPSILON);
        return result;
    }

    let allDeriveEpsilon = true;
    for (const symbol of sequence) {
        const symbolFirst = firstSets.get(symbol) || new Set();
        for (const s of symbolFirst) {
            if (s !== EPSILON) {
                result.add(s);
            }
        }
        if (!symbolFirst.has(EPSILON)) {
            allDeriveEpsilon = false;
            break;
        }
    }

    if (allDeriveEpsilon) {
        result.add(EPSILON);
    }

    return result;
}
