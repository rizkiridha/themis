figma.showUI(__html__, { width: 480, height: 760, themeColors: false });

function uint8ToBase64(bytes: Uint8Array): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let result = '';
  const len = bytes.length;
  for (let i = 0; i < len; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < len ? bytes[i + 1] : 0;
    const b2 = i + 2 < len ? bytes[i + 2] : 0;
    result += chars[b0 >> 2];
    result += chars[((b0 & 3) << 4) | (b1 >> 4)];
    result += i + 1 < len ? chars[((b1 & 15) << 2) | (b2 >> 6)] : '=';
    result += i + 2 < len ? chars[b2 & 63] : '=';
  }
  return result;
}

figma.ui.onmessage = async (msg) => {

  // ── Resize ───────────────────────────────────────────────────────────────────

  if (msg.type === 'resize') {
    figma.ui.resize(msg.width, msg.height);
  }

  // ── Settings ────────────────────────────────────────────────────────────────

  if (msg.type === 'get-settings') {
    const [keysRaw, defaultProvider] = await Promise.all([
      figma.clientStorage.getAsync('themis-api-keys'),
      figma.clientStorage.getAsync('themis-default-provider'),
    ]);
    const apiKeys = keysRaw
      ? JSON.parse(keysRaw)
      : { claude: '', openai: '', gemini: '' };
    figma.ui.postMessage({
      type: 'settings-result',
      apiKeys,
      defaultProvider: defaultProvider || 'claude',
    });
  }

  if (msg.type === 'save-settings') {
    await Promise.all([
      figma.clientStorage.setAsync('themis-api-keys', JSON.stringify(msg.apiKeys)),
      figma.clientStorage.setAsync('themis-default-provider', msg.defaultProvider || 'claude'),
    ]);
    figma.ui.postMessage({ type: 'settings-saved' });
  }

  // ── Frame selection ──────────────────────────────────────────────────────────

  if (msg.type === 'get-selection') {
    const selection = figma.currentPage.selection;
    const frames = selection
      .filter(n => n.type === 'FRAME' || n.type === 'COMPONENT' || n.type === 'INSTANCE')
      .map(n => ({
        id: n.id,
        name: n.name,
        type: n.type,
        width: (n as FrameNode).width,
        height: (n as FrameNode).height,
      }));
    figma.ui.postMessage({ type: 'selection-result', frames, count: frames.length });
  }

  // ── Export frame ─────────────────────────────────────────────────────────────

  if (msg.type === 'export-frame') {
    console.log('[Themis] export-frame received, frameId:', msg.frameId);
    const node = figma.getNodeById(msg.frameId);
    if (!node) {
      console.log('[Themis] node not found for id:', msg.frameId);
      figma.ui.postMessage({ type: 'error', message: 'Frame not found' });
      return;
    }
    console.log('[Themis] node found:', node.type, node.name);
    console.log('[Themis] has exportAsync?', typeof (node as any).exportAsync);
    try {
      const imageBytes = await (node as ExportMixin).exportAsync({
        format: 'PNG',
        constraint: { type: 'SCALE', value: 1 },
      });
      console.log('[Themis] exportAsync done, bytes length:', imageBytes.length);
      const base64 = uint8ToBase64(imageBytes);
      console.log('[Themis] base64 encode done, length:', base64.length);
      figma.ui.postMessage({
        type: 'export-result',
        frameId: msg.frameId,
        frameName: node.name,
        imageBase64: base64,
      });
    } catch (error: any) {
      console.log('[Themis] export error:', error);
      figma.ui.postMessage({ type: 'error', message: `Export failed: ${error.message}` });
    }
  }

  // ── E2E: all frames in current page ─────────────────────────────────────────

  if (msg.type === 'get-all-frames') {
    const frames = figma.currentPage.children
      .filter(n => n.type === 'FRAME')
      .map(n => {
        const frame = n as FrameNode;
        return {
          id: frame.id,
          name: frame.name,
          width: frame.width,
          height: frame.height,
          hasConnections: frame.reactions.some(r => r.action?.type === 'NODE'),
        };
      });
    figma.ui.postMessage({ type: 'all-frames', frames });
  }

  // ── E2E: interactive elements (nodes with prototype connections) ─────────────

  if (msg.type === 'get-interactive-elements') {
    const node = figma.getNodeById(msg.frameId);
    if (!node || !('children' in node)) {
      figma.ui.postMessage({ type: 'interactive-elements', elements: [] });
      return;
    }

    const elements: any[] = [];

    function traverse(parent: ChildrenMixin) {
      for (const child of parent.children) {
        if ('reactions' in child) {
          const destinations = (child as SceneNode & ReactionMixin).reactions
            .filter(r => r.action?.type === 'NODE')
            .map(r => (r.action as { type: 'NODE'; destinationId: string | null }).destinationId)
            .filter((id): id is string => id !== null);

          if (destinations.length > 0) {
            elements.push({
              id: child.id,
              name: child.name,
              type: child.type,
              destinationIds: destinations,
            });
          }
        }
        if ('children' in child) {
          traverse(child as unknown as ChildrenMixin);
        }
      }
    }

    traverse(node as unknown as ChildrenMixin);
    figma.ui.postMessage({ type: 'interactive-elements', elements });
  }
};

// Notify UI when selection changes
figma.on('selectionchange', () => {
  const frames = figma.currentPage.selection.filter(
    n => n.type === 'FRAME' || n.type === 'COMPONENT' || n.type === 'INSTANCE'
  );
  figma.ui.postMessage({
    type: 'selection-changed',
    hasFrames: frames.length > 0,
    count: frames.length,
  });
});
