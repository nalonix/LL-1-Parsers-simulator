import { RenderNode, RenderLink } from "./layout.js";

export function renderTree(svg: SVGSVGElement, nodes: RenderNode[], links: RenderLink[], currentNodeId?: string) {
    // Clear SVG
    while (svg.firstChild) {
        svg.removeChild(svg.firstChild);
    }

    if (nodes.length === 0) return;

    const padding = 50;
    const minX = Math.min(...nodes.map(n => n.x));
    const maxX = Math.max(...nodes.map(n => n.x));
    const minY = Math.min(...nodes.map(n => n.y));
    const maxY = Math.max(...nodes.map(n => n.y));

    const width = maxX - minX + padding * 2;
    const height = maxY - minY + padding * 2;

    svg.setAttribute("viewBox", `${minX - padding} ${minY - padding} ${width} ${height}`);

    const gLinks = document.createElementNS("http://www.w3.org/2000/svg", "g");
    gLinks.setAttribute("class", "links");
    svg.appendChild(gLinks);

    for (const link of links) {
        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("class", "link");
        line.setAttribute("x1", link.source.x.toString());
        line.setAttribute("y1", link.source.y.toString());
        line.setAttribute("x2", link.target.x.toString());
        line.setAttribute("y2", link.target.y.toString());
        gLinks.appendChild(line);
    }

    const gNodes = document.createElementNS("http://www.w3.org/2000/svg", "g");
    gNodes.setAttribute("class", "nodes");
    svg.appendChild(gNodes);

    for (const node of nodes) {
        const gn = document.createElementNS("http://www.w3.org/2000/svg", "g");
        let className = "node";
        if (node.id === currentNodeId) className += " highlight-node";
        if (node.consumed) className += " consumed-node";
        gn.setAttribute("class", className);
        gn.setAttribute("transform", `translate(${node.x},${node.y})`);

        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("r", "20");
        gn.appendChild(circle);

        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.setAttribute("dy", "5");
        text.setAttribute("text-anchor", "middle");
        text.textContent = node.symbol;
        gn.appendChild(text);

        gNodes.appendChild(gn);
    }
}
