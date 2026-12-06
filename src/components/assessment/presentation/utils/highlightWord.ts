export const clearWordHighlight = () => {
  if ("highlights" in CSS) {
    (CSS as any).highlights.delete("tts-word-highlight");
  }
};


export const highlightWordInElement = (
  elId: string | "question",
  globalCharIdx: number,
  segStartChar: number,
): DOMRect | null => {
  if (!("highlights" in CSS)) return null;

  let el: HTMLElement | null = null;
  if (elId === "question") {
    el = document.querySelector(
      '[data-read-cursor-target="question"]',
    ) as HTMLElement | null;
  } else {
    el = document.getElementById(elId);
  }
  if (!el) return null;

  clearWordHighlight();

  const localIdx = globalCharIdx - segStartChar;

  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
  let currentNode: Node | null;
  let currentOffset = 0;
  let targetNode: Node | null = null;
  let targetOffset = 0;

  while ((currentNode = walker.nextNode())) {
    const len = currentNode.nodeValue?.length || 0;
    if (currentOffset + len > localIdx) {
      targetNode = currentNode;
      targetOffset = localIdx - currentOffset;
      break;
    }
    currentOffset += len;
  }

  if (targetNode && targetNode.nodeValue) {
    const text = targetNode.nodeValue;
    let endOffset = targetOffset;
    while (endOffset < text.length && !/\s/.test(text[endOffset])) {
      endOffset++;
    }

    try {
      const range = new Range();
      range.setStart(targetNode, targetOffset);
      range.setEnd(targetNode, endOffset);

      const highlight = new (window as any).Highlight(range);
      (CSS as any).highlights.set("tts-word-highlight", highlight);

      return range.getBoundingClientRect();
    } catch (e) {
      console.error("Highlight API error:", e);
    }
  }
  return null;
};

