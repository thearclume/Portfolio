import React from "react";

function renderInline(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={match.index} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={match.index}
          className="rounded-md border border-white/[0.08] bg-[#121212] px-1.5 py-0.5 font-mono text-[0.85em] text-[#1DB954]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

export function MarkdownRenderer({ content }: { content: string }) {
  const blocks = content.split(/\n{2,}/);

  return (
    <div className="space-y-4 text-sm leading-[1.8] text-[#D4D4D4] sm:text-[15px]">
      {blocks.map((block, idx) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        if (trimmed.startsWith("```") && trimmed.endsWith("```")) {
          const lines = trimmed.split("\n");
          const codeBody = lines.slice(1, -1).join("\n");
          return (
            <pre
              key={idx}
              className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#0B0B0B] p-4 font-mono text-xs leading-relaxed text-[#E5E5E5]"
            >
              <code>{codeBody}</code>
            </pre>
          );
        }

        if (trimmed.startsWith("### ")) {
          return (
            <h3
              key={idx}
              className="pt-2 text-base font-semibold tracking-tight text-white"
            >
              {renderInline(trimmed.slice(4))}
            </h3>
          );
        }

        if (trimmed.startsWith("## ")) {
          return (
            <h2
              key={idx}
              className="pt-3 text-lg font-semibold tracking-tight text-white sm:text-xl"
            >
              {renderInline(trimmed.slice(3))}
            </h2>
          );
        }

        if (trimmed.startsWith("# ")) {
          return (
            <h1
              key={idx}
              className="pt-2 text-xl font-semibold tracking-tight text-white sm:text-2xl"
            >
              {renderInline(trimmed.slice(2))}
            </h1>
          );
        }

        if (trimmed.startsWith("> ")) {
          return (
            <blockquote
              key={idx}
              className="border-l-2 border-[#1DB954]/60 pl-4 italic text-[#B8B8B8]"
            >
              {renderInline(trimmed.replace(/^>\s?/gm, ""))}
            </blockquote>
          );
        }

        const lines = trimmed.split("\n");
        if (lines.every((l) => l.trim().startsWith("- ") || l.trim().startsWith("* "))) {
          return (
            <ul key={idx} className="space-y-2 pl-1">
              {lines.map((line, li) => (
                <li key={li} className="flex items-start gap-2.5">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1DB954]" />
                  <span>{renderInline(line.trim().slice(2))}</span>
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={idx} className="whitespace-pre-line">
            {renderInline(trimmed)}
          </p>
        );
      })}
    </div>
  );
}
