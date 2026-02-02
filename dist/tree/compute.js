export function computeTreeLayout(root) {
    if (!root)
        return { nodes: [], links: [] };
    const hierarchy = d3.hierarchy(root, (d) => d.children);
    const treeLayout = d3.tree().nodeSize([80, 80]);
    const rootWithLayout = treeLayout(hierarchy);
    const nodes = rootWithLayout.descendants().map((d) => ({
        id: d.data.id,
        symbol: d.data.symbol,
        x: d.x,
        y: d.y,
        consumed: d.data.consumed,
        isEpsilon: d.data.isEpsilon
    }));
    const links = rootWithLayout.links().map((l) => ({
        source: { x: l.source.x, y: l.source.y },
        target: { x: l.target.x, y: l.target.y }
    }));
    return { nodes, links };
}
