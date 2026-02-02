import { Symbol, Grammar, EPSILON, END_SYMBOL } from "./types.js";
import { FirstSets, computeSequenceFirst } from "./first.js";

export type FollowSets = Map<Symbol, Set<Symbol>>;

export function computeFollowSets(grammar: Grammar, firstSets: FirstSets): FollowSets {
    const followSets: FollowSets = new Map();

    for (const nt of grammar.nonTerminals) {
        followSets.set(nt, new Set());
    }

    followSets.get(grammar.startSymbol)!.add(END_SYMBOL);

    let changed = true;
    while (changed) {
        changed = false;
        for (const prod of grammar.productions) {
            const { left, right } = prod;

            for (let i = 0; i < right.length; i++) {
                const symbol = right[i];
                if (grammar.nonTerminals.has(symbol)) {
                    const currentFollow = followSets.get(symbol)!;
                    const beforeSize = currentFollow.size;

                    const rest = right.slice(i + 1);
                    const firstRest = computeSequenceFirst(rest, firstSets);

                    for (const s of firstRest) {
                        if (s !== EPSILON) {
                            currentFollow.add(s);
                        }
                    }

                    if (firstRest.has(EPSILON)) {
                        const followLeft = followSets.get(left)!;
                        for (const s of followLeft) {
                            currentFollow.add(s);
                        }
                    }

                    if (currentFollow.size !== beforeSize) {
                        changed = true;
                    }
                }
            }
        }
    }

    return followSets;
}
