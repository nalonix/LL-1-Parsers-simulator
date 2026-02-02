import { EPSILON } from "./types.js";
export function computeFirstSets(grammar) {
    const firstSets = new Map();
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
            const currentFirst = firstSets.get(left);
            const beforeSize = currentFirst.size;
            if (right.length === 0) {
                currentFirst.add(EPSILON);
            }
            else {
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
export function computeSequenceFirst(sequence, firstSets) {
    const result = new Set();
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
