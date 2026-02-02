import { Symbol, Production, Grammar, EPSILON } from "./types.js";

export function parseGrammar(input: string): Grammar {
    const lines = input.split("\n").map(line => line.trim()).filter(line => line.length > 0);
    const productions: Production[] = [];
    const nonTerminals = new Set<Symbol>();
    const potentialTerminals = new Set<Symbol>();

    for (const line of lines) {
        const parts = line.split("->");
        if (parts.length !== 2) continue;

        const left = parts[0].trim();
        nonTerminals.add(left);

        const rightOptions = parts[1].split("|").map(opt => opt.trim());
        for (const option of rightOptions) {
            const rightSymbols = option === EPSILON || option === ""
                ? []
                : option.split(/\s+/).filter(s => s.length > 0);

            productions.push({ left, right: rightSymbols });

            for (const symbol of rightSymbols) {
                if (symbol !== EPSILON) {
                    potentialTerminals.add(symbol);
                }
            }
        }
    }

    if (productions.length === 0) {
        throw new Error("No productions found in grammar.");
    }

    const terminals = new Set<Symbol>();
    for (const sym of potentialTerminals) {
        if (!nonTerminals.has(sym)) {
            terminals.add(sym);
        }
    }

    return {
        startSymbol: productions[0].left,
        nonTerminals,
        terminals,
        productions
    };
}
