import { Grammar, EPSILON, Symbol } from "../grammar/types.js";
import { FirstSets } from "../grammar/first.js";
import { FollowSets } from "../grammar/follow.js";
import { ParseTable } from "../grammar/table.js";

export function renderFirstFollowTable(container: HTMLElement, grammar: Grammar, firstSets: FirstSets, followSets: FollowSets) {
    let html = `<table>
    <thead>
        <tr>
            <th>Non-terminal</th>
            <th>FIRST</th>
            <th>FOLLOW</th>
        </tr>
    </thead>
    <tbody>`;

    for (const nt of Array.from(grammar.nonTerminals)) {
        const first = Array.from(firstSets.get(nt)!).join(", ");
        const follow = Array.from(followSets.get(nt)!).join(", ");
        html += `<tr>
        <td>${nt}</td>
        <td>{ ${first} }</td>
        <td>{ ${follow} }</td>
    </tr>`;
    }

    html += `</tbody></table>`;
    container.innerHTML = html;
}

export function renderParseTable(container: HTMLElement, grammar: Grammar, parseTable: ParseTable) {
    const terminals = Array.from(grammar.terminals).concat(["$"]);
    const nonTerminals = Array.from(grammar.nonTerminals);

    let html = `<table>
    <thead>
        <tr>
            <th></th>
            ${terminals.map(t => `<th>${t}</th>`).join("")}
        </tr>
    </thead>
    <tbody>`;

    for (const nt of nonTerminals) {
        html += `<tr><th>${nt}</th>`;
        for (const t of terminals) {
            const prod = parseTable.get(nt)?.get(t);
            if (prod) {
                html += `<td>${prod.left} -> ${prod.right.join(" ") || EPSILON}</td>`;
            } else {
                html += `<td></td>`;
            }
        }
        html += `</tr>`;
    }

    html += `</tbody></table>`;
    container.innerHTML = html;
}
