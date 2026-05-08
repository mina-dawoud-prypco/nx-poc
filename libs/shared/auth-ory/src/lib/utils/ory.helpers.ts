import { UiNode } from '@ory/client-fetch';

export function getNodeValue(nodes: UiNode[] | undefined, name: string): string | null {
  const n = nodes?.find(node => {
    const attrs = node.attributes as unknown as Record<string, unknown>;
    return attrs?.['name'] === name;
  });
  if (n) {
    const attrs = n.attributes as unknown as Record<string, unknown>;
    return (attrs?.['value'] ?? null) as string | null;
  }
  return null;
}

export function hasNode(nodes: UiNode[] | undefined, name: string): boolean {
  return !!nodes?.some(node => {
    const attrs = node.attributes as unknown as Record<string, unknown>;
    return attrs?.['name'] === name;
  });
}
