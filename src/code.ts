figma.showUI(__html__, { width: 480, height: 700, themeColors: false });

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

  // ── Get Figma Specs (for MCP-style detailed analysis) ───────────────────────

  if (msg.type === 'get-frame-specs') {
    const node = figma.getNodeById(msg.frameId);
    if (!node) {
      figma.ui.postMessage({ type: 'frame-specs', frameId: msg.frameId, specs: null });
      return;
    }

    const specs = extractFrameSpecs(node);
    figma.ui.postMessage({ type: 'frame-specs', frameId: msg.frameId, specs });
  }

  // ── Settings ───────────────────────────────────────────────────────────────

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
      .filter(n => 
        n.type === 'FRAME' || 
        n.type === 'COMPONENT' || 
        n.type === 'INSTANCE' ||
        n.type === 'SECTION' ||
        n.type === 'GROUP'
      )
      .map(n => ({
        id: n.id,
        name: n.name,
        type: n.type,
        width: (n as FrameNode).width,
        height: (n as FrameNode).height,
      }));
    figma.ui.postMessage({ type: 'selection-result', frames, count: frames.length });
  }

  // ── Export with options ──────────────────────────────────────────────────────

  if (msg.type === 'export-with-options') {
    const { mode, scale = 2, frameIds, includeFigJam } = msg;
    console.log('[Themis] export-with-options:', { mode, scale, frameIds, includeFigJam });

    try {
      let nodesToExport: SceneNode[] = [];
      let exportName = 'export';

      if (mode === 'selection') {
        const selection = figma.currentPage.selection.filter(n => 
          n.type === 'FRAME' || 
          n.type === 'COMPONENT' || 
          n.type === 'INSTANCE' ||
          n.type === 'SECTION' ||
          n.type === 'GROUP'
        );
        nodesToExport = selection;
        exportName = selection.length === 1 ? selection[0].name : 'selection';
      } else if (mode === 'visible-area') {
        // Export the visible bounding box of selected frames plus surrounding content
        // This captures FigJam arrows pasted into the canvas
        const selection = figma.currentPage.selection.filter(n => 
          n.type === 'FRAME' || 
          n.type === 'COMPONENT' || 
          n.type === 'INSTANCE' ||
          n.type === 'SECTION' ||
          n.type === 'GROUP'
        );
        if (selection.length === 0) {
          figma.ui.postMessage({ type: 'error', message: 'No frames selected' });
          return;
        }
        
        // Calculate bounding box of all selected nodes
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        for (const node of selection) {
          const bounds = 'absoluteBoundingBox' in node ? node.absoluteBoundingBox : null;
          if (bounds) {
            minX = Math.min(minX, bounds.x);
            minY = Math.min(minY, bounds.y);
            maxX = Math.max(maxX, bounds.x + bounds.width);
            maxY = Math.max(maxY, bounds.y + bounds.height);
          }
        }
        
        if (minX === Infinity) {
          figma.ui.postMessage({ type: 'error', message: 'Cannot calculate bounds' });
          return;
        }

        // Store original viewport
        const originalViewport = { x: figma.viewport.x, y: figma.viewport.y, zoom: figma.viewport.zoom };
        
        // Zoom to fit selection - scroll to the bounds
        const padding = 50;
        figma.viewport.scrollAndZoomIntoView(selection);
        
        // Wait for viewport to update
        await new Promise(resolve => setTimeout(resolve, 100));
        
        const exportWidth = (maxX - minX + padding * 2);
        const exportHeight = (maxY - minY + padding * 2);
        
        try {
          const imageBytes = await figma.currentPage.exportAsync({
            format: 'PNG',
            constraint: { type: 'SCALE', value: actualScale },
          });
          
          const base64 = uint8ToBase64(imageBytes);
          
          figma.ui.postMessage({
            type: 'export-result',
            frameId: selection[0].id,
            frameName: 'visible-area',
            imageBase64: base64,
            width: (maxX - minX + padding * 2) * actualScale,
            height: (maxY - minY + padding * 2) * actualScale,
          });
        } finally {
          // Restore original viewport
          figma.viewport.x = originalViewport.x;
          figma.viewport.y = originalViewport.y;
          figma.viewport.zoom = originalViewport.zoom;
        }
        return;
      } else if (mode === 'specific-frames' && frameIds?.length > 0) {
        nodesToExport = frameIds
          .map(id => figma.getNodeById(id))
          .filter((n): n is SceneNode => n !== null);
        exportName = nodesToExport.length === 1 ? nodesToExport[0].name : 'frames';
      }

      if (nodesToExport.length === 0) {
        figma.ui.postMessage({ type: 'error', message: 'No valid frames to export' });
        return;
      }

      const MAX_DIMENSION = 8000;
      const nodeWidth = (nodesToExport[0] as FrameNode).width;
      const nodeHeight = (nodesToExport[0] as FrameNode).height;
      
      // Auto-reduce scale if image would exceed max dimension
      let actualScale = scale;
      if (nodeWidth * scale > MAX_DIMENSION || nodeHeight * scale > MAX_DIMENSION) {
        actualScale = Math.min(
          scale,
          Math.floor(MAX_DIMENSION / Math.max(nodeWidth, nodeHeight))
        ) as 1 | 2 | 3 | 4;
        if (actualScale < 1) actualScale = 1;
        console.log(`[Themis] Auto-reduced scale from ${scale}x to ${actualScale}x to fit ${MAX_DIMENSION}px limit`);
      }

      // Export with high quality scale
      const imageBytes = await (nodesToExport[0] as ExportMixin).exportAsync({
        format: 'PNG',
        constraint: { type: 'SCALE', value: actualScale },
      });
      
      const base64 = uint8ToBase64(imageBytes);
      
      figma.ui.postMessage({
        type: 'export-result',
        frameId: nodesToExport[0].id,
        frameName: exportName,
        imageBase64: base64,
        width: (nodesToExport[0] as FrameNode).width * scale,
        height: (nodesToExport[0] as FrameNode).height * scale,
      });

      // Cleanup if we created temp nodes
      if (mode === 'visible-area') {
        // Remove temporary export frames
        const tempFrames = figma.currentPage.children.filter(c => c.name.startsWith('Themis'));
        for (const f of tempFrames) {
          f.remove();
        }
      }
    } catch (error: any) {
      console.log('[Themis] export error:', error);
      figma.ui.postMessage({ type: 'error', message: `Export failed: ${error.message}` });
    }
  }

  // ── Legacy export-frame handler (backwards compatibility) ───────────────────

  if (msg.type === 'export-frame') {
    const node = figma.getNodeById(msg.frameId);
    if (!node) {
      figma.ui.postMessage({ type: 'error', message: 'Frame not found' });
      return;
    }
    try {
      const imageBytes = await (node as ExportMixin).exportAsync({
        format: 'PNG',
        constraint: { type: 'SCALE', value: 2 },
      });
      const base64 = uint8ToBase64(imageBytes);
      figma.ui.postMessage({
        type: 'export-result',
        frameId: msg.frameId,
        frameName: node.name,
        imageBase64: base64,
      });
    } catch (error: any) {
      figma.ui.postMessage({ type: 'error', message: `Export failed: ${error.message}` });
    }
  }

  // ── E2E: all frames in current page ─────────────────────────────────────────

  if (msg.type === 'get-all-frames') {
    const frames = figma.currentPage.children
      .filter(n => n.type === 'FRAME' || n.type === 'SECTION' || n.type === 'GROUP')
      .map(n => {
        const frame = n as FrameNode;
        return {
          id: frame.id,
          name: frame.name,
          type: n.type,
          width: frame.width,
          height: frame.height,
          hasConnections: frame.reactions ? frame.reactions.some(r => r.action?.type === 'NODE') : false,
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
    n => n.type === 'FRAME' || n.type === 'COMPONENT' || n.type === 'INSTANCE' || n.type === 'SECTION' || n.type === 'GROUP'
  );
  figma.ui.postMessage({
    type: 'selection-changed',
    hasFrames: frames.length > 0,
    count: frames.length,
  });
});

// ── Extract Comprehensive Figma Specs ───────────────────────────────────────

interface FrameSpecs {
  id: string;
  name: string;
  type: string;
  width: number;
  height: number;
  layoutMode: string | null;
  primaryAxisSizing: string | null;
  counterAxisSizing: string | null;
  itemSpacing: number | null;
  paddingTop: number;
  paddingRight: number;
  paddingBottom: number;
  paddingLeft: number;
  fills: any[];
  strokes: any[];
  effects: any[];
  cornerRadius: any;
  constraints: { horizontal: string; vertical: string } | null;
  typography: any[];
  children: any[];
  componentInfo: { isComponent: boolean; componentName: string | null; variant: string | null } | null;
  designTokens: Record<string, any>;
  layerHierarchy: string;
}

function extractFrameSpecs(node: SceneNode): FrameSpecs {
  const base = {
    id: node.id,
    name: node.name,
    type: node.type,
    width: 'width' in node ? node.width : 0,
    height: 'height' in node ? node.height : 0,
  };

  let layoutMode: string | null = null;
  let primaryAxisSizing: string | null = null;
  let counterAxisSizing: string | null = null;
  let itemSpacing: number | null = null;
  let paddingTop = 0, paddingRight = 0, paddingBottom = 0, paddingLeft = 0;
  let constraints: { horizontal: string; vertical: string } | null = null;

  if ('layoutMode' in node && node.layoutMode) {
    layoutMode = node.layoutMode === 'HORIZONTAL' ? 'Horizontal' : 'Vertical';
    primaryAxisSizing = node.primaryAxisSizingMode === 'FIXED' ? 'Fixed' : 'Auto';
    counterAxisSizing = node.counterAxisSizingMode === 'FIXED' ? 'Fixed' : 'Auto';
    itemSpacing = node.itemSpacing;
    paddingTop = node.paddingTop;
    paddingRight = node.paddingRight;
    paddingBottom = node.paddingBottom;
    paddingLeft = node.paddingLeft;
  }

  if ('constraints' in node) {
    constraints = {
      horizontal: node.constraints.horizontal,
      vertical: node.constraints.vertical,
    };
  }

  const fills = 'fills' in node ? (node.fills as any[]).filter(f => f.type === 'SOLID').map(f => ({
    color: f.color ? rgbToHex(f.color) : null,
    opacity: f.opacity ?? 1,
  })) : [];

  const strokes = 'strokes' in node ? (node.strokes as any[]).filter(s => s.type === 'SOLID').map(s => ({
    color: s.color ? rgbToHex(s.color) : null,
  })) : [];

  const effects = 'effects' in node ? (node.effects as any[]).map(e => ({
    type: e.type,
    visible: e.visible,
    color: e.color ? rgbToHex(e.color) : null,
    offset: e.offset,
    radius: e.radius,
  })) : [];

  const cornerRadius = 'cornerRadius' in node ? node.cornerRadius : null;

  const typography: any[] = [];
  if ('children' in node) {
    for (const child of (node as any).children) {
      if ('characters' in child && 'style' in child) {
        typography.push({
          text: child.characters.substring(0, 100),
          fontFamily: child.style.fontFamily,
          fontSize: child.style.fontSize,
          fontWeight: child.style.fontWeight,
          lineHeight: child.style.lineHeightPx,
          letterSpacing: child.style.letterSpacing,
          textAlign: child.style.textAlignHorizontal,
        });
      }
    }
  }

  let componentInfo: { isComponent: boolean; componentName: string | null; variant: string | null } | null = null;
  if (node.type === 'COMPONENT' || node.type === 'INSTANCE') {
    componentInfo = {
      isComponent: true,
      componentName: node.type === 'COMPONENT' ? node.name : (node as InstanceNode).componentId ? `Instance of ${(node as InstanceNode).componentId.split(':')[1]}` : null,
      variant: node.type === 'COMPONENT' && 'variantProperties' in node ? node.variantProperties : null,
    };
  }

  const designTokens: Record<string, any> = {};
  if ('boundVariables' in node) {
    const vars = node.boundVariables;
    if (vars) {
      for (const [key, value] of Object.entries(vars)) {
        if (value && typeof value === 'object' && 'type' in value) {
          designTokens[key] = value.type;
        }
      }
    }
  }

  const layerHierarchy = buildLayerHierarchy(node, 0);

  return {
    ...base,
    layoutMode,
    primaryAxisSizing,
    counterAxisSizing,
    itemSpacing,
    paddingTop,
    paddingRight,
    paddingBottom,
    paddingLeft,
    fills,
    strokes,
    effects,
    cornerRadius,
    constraints,
    typography,
    children: 'children' in node ? (node.children as SceneNode[]).slice(0, 20).map(c => ({
      name: c.name,
      type: c.type,
      width: 'width' in c ? c.width : 0,
      height: 'height' in c ? c.height : 0,
    })) : [],
    componentInfo,
    designTokens,
    layerHierarchy,
  };
}

function rgbToHex(color: { r: number; g: number; b: number }): string {
  const r = Math.round(color.r * 255);
  const g = Math.round(color.g * 255);
  const b = Math.round(color.b * 255);
  return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
}

function buildLayerHierarchy(node: SceneNode, depth: number): string {
  const indent = '  '.repeat(depth);
  let result = `${indent}${node.name} (${node.type})`;
  if ('children' in node && node.children.length > 0) {
    const maxChildren = depth < 3 ? node.children.length : 5;
    for (let i = 0; i < Math.min(maxChildren, node.children.length); i++) {
      result += '\n' + buildLayerHierarchy(node.children[i] as SceneNode, depth + 1);
    }
    if (node.children.length > maxChildren) {
      result += '\n' + indent + `  ... and ${node.children.length - maxChildren} more`;
    }
  }
  return result;
}
