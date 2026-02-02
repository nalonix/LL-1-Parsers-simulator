import { ParseTreeNode } from "../parser/state.js";
import { RenderNode, RenderLink } from "./layout.js";

declare const d3: any;

export function computeTreeLayout(root: ParseTreeNode): { nodes: RenderNode[], links: RenderLink[] } {
    if (!root) return { nodes: [], links: [] };

    const hierarchy = d3.hierarchy(root, (d: ParseTreeNode) => d.children);
    const treeLayout = d3.tree().nodeSize([80, 80]);
    const rootWithLayout = treeLayout(hierarchy);

    const nodes: RenderNode[] = rootWithLayout.descendants().map((d: any) => ({
        id: d.data.id,
        symbol: d.data.symbol,
        x: d.x,
        y: d.y,
        consumed: d.data.consumed,
        isEpsilon: d.data.isEpsilon
    }));

    const links: RenderLink[] = rootWithLayout.links().map((l: any) => ({
        source: { x: l.source.x, y: l.source.y },
        target: { x: l.target.x, y: l.target.y }
    }));

    return { nodes, links };
}
