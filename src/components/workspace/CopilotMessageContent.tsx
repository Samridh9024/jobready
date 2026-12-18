import type { ReactNode } from "react";

function renderInlineFormatting(text: string): ReactNode[] {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return tokens
    .filter((token) => token.length > 0)
    .map((token, index) => {
      if (token.startsWith("`") && token.endsWith("`") && token.length >= 2) {
        return (
          <code
            key={index}
            className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[12px] text-slate-800"
          >
            {token.slice(1, -1)}
          </code>
        );
      }
      if (token.startsWith("**") && token.endsWith("**") && token.length >= 4) {
        return (
          <strong key={index} className="font-semibold text-slate-900">
            {token.slice(2, -2)}
          </strong>
        );
      }
      if (token.startsWith("*") && token.endsWith("*") && token.length >= 2) {
        return (
          <em key={index} className="italic">
            {token.slice(1, -1)}
          </em>
        );
      }
      return token;
    });
}

function renderTextSegment(segment: string, baseKey: string): ReactNode[] {
  const lines = segment.split(/\r?\n/);
  const blocks: ReactNode[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    const trimmed = line.trim();

    if (!trimmed) {
      index += 1;
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      blocks.push(
        <p
          key={`${baseKey}-h-${index}`}
          className="text-sm font-bold text-slate-900"
        >
          {renderInlineFormatting(headingMatch[2])}
        </p>
      );
      index += 1;
      continue;
    }

    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (index < lines.length && /^[-*•]\s+/.test(lines[index].trim())) {
        items.push(lines[index].trim().replace(/^[-*•]\s+/, ""));
        index += 1;
      }
      blocks.push(
        <ul
          key={`${baseKey}-ul-${index}`}
          className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700"
        >
          {items.map((item, itemIdx) => (
            <li key={itemIdx}>{renderInlineFormatting(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (index < lines.length && /^\d+\.\s+/.test(lines[index].trim())) {
        items.push(lines[index].trim().replace(/^\d+\.\s+/, ""));
        index += 1;
      }
      blocks.push(
        <ol
          key={`${baseKey}-ol-${index}`}
          className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700"
        >
          {items.map((item, itemIdx) => (
            <li key={itemIdx}>{renderInlineFormatting(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    const paragraphLines: string[] = [trimmed];
    index += 1;
    while (index < lines.length) {
      const nextTrimmed = lines[index].trim();
      if (
        !nextTrimmed ||
        /^(#{1,3})\s+/.test(nextTrimmed) ||
        /^[-*•]\s+/.test(nextTrimmed) ||
        /^\d+\.\s+/.test(nextTrimmed)
      ) {
        break;
      }
      paragraphLines.push(nextTrimmed);
      index += 1;
    }

    blocks.push(
      <p
        key={`${baseKey}-p-${index}`}
        className="text-sm leading-relaxed text-slate-700"
      >
        {renderInlineFormatting(paragraphLines.join(" "))}
      </p>
    );
  }

  return blocks;
}

/**
 * Safely formats assistant replies (headings, lists, code blocks, and emphasis) as React nodes.
 */
export function CopilotMessageContent({ content }: { content: string }) {
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2.5">
      {parts.map((part, idx) => {
        if (part.startsWith("```") && part.endsWith("```") && part.length >= 6) {
          const inner = part.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\r?\n/, "");
          return (
            <pre
              key={`code-${idx}`}
              className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-900 p-3.5 font-mono text-xs leading-relaxed text-slate-100"
            >
              <code>{inner.trim()}</code>
            </pre>
          );
        }
        return renderTextSegment(part, `seg-${idx}`);
      })}
    </div>
  );
}
