import React, { useMemo, useState } from "react";
import {
  ExternalLink,
  Link2,
  Network,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  useStudioOS,
  type ThreadNode,
  type ThreadNodeType,
} from "../../context/StudioOSContext";

const MAC_CARD =
  "rounded-[22px] border border-white/[0.08] bg-[#181818]/75 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]";

const STOP_WORDS = new Set([
  "what",
  "did",
  "i",
  "save",
  "saved",
  "about",
  "the",
  "a",
  "an",
  "my",
  "in",
  "on",
  "to",
  "for",
  "of",
  "and",
  "or",
  "with",
  "show",
  "me",
  "find",
  "all",
  "things",
  "notes",
  "from",
  "how",
  "does",
  "is",
  "are",
  "that",
  "this",
]);

function scoreNaturalQuery(node: ThreadNode, query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;

  const tokens = q
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));

  if (tokens.length === 0) {
    // Fallback substring match if query only had stop words
    return `${node.title} ${node.content} ${node.type}`.toLowerCase().includes(q)
      ? 1
      : 0;
  }

  let score = 0;
  const titleLower = node.title.toLowerCase();
  const contentLower = node.content.toLowerCase();
  const typeLower = node.type.toLowerCase();
  const tagsLower = node.tags.map((t) => t.toLowerCase());

  for (const tok of tokens) {
    if (titleLower.includes(tok)) score += 4;
    if (tagsLower.some((t) => t.includes(tok))) score += 3;
    if (typeLower.includes(tok)) score += 2;
    if (contentLower.includes(tok)) score += 2;
    if (node.url && node.url.toLowerCase().includes(tok)) score += 1;
  }

  return score;
}

export function ThreadModule({ onNotify }: { onNotify: (msg: string) => void }) {
  const { threadNodes, addThreadNode, connectThreadNodes, deleteThreadNode } =
    useStudioOS();

  const [naturalQuery, setNaturalQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(
    threadNodes[0]?.id ?? null
  );
  const [showAdd, setShowAdd] = useState(false);

  // New entry state
  const [title, setTitle] = useState("");
  const [type, setType] = useState<ThreadNodeType>("Thought");
  const [content, setContent] = useState("");
  const [url, setUrl] = useState("");
  const [tags, setTags] = useState("Systems, Ideas");
  const [linkToId, setLinkToId] = useState("");

  const rankedNodes = useMemo(() => {
    const q = naturalQuery.trim();
    if (!q) {
      return threadNodes.map((node) => ({ node, score: 1 }));
    }
    return threadNodes
      .map((node) => ({ node, score: scoreNaturalQuery(node, q) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score);
  }, [threadNodes, naturalQuery]);

  const activeNode = useMemo(
    () =>
      threadNodes.find((n) => n.id === selectedId) ||
      rankedNodes[0]?.node ||
      null,
    [threadNodes, selectedId, rankedNodes]
  );

  const handleSaveNode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      onNotify("Title and memory content are required.");
      return;
    }
    const connections = linkToId ? [linkToId] : [];
    addThreadNode({
      title: title.trim(),
      type,
      content: content.trim(),
      url: url.trim() || undefined,
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      connections,
    });
    setTitle("");
    setContent("");
    setUrl("");
    setLinkToId("");
    setShowAdd(false);
    onNotify("Saved into THREAD external brain.");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#1DB954]">
            THREAD · External Brain
          </span>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-white sm:text-2xl">
            Search your own memory naturally.
          </h2>
          <p className="mt-1 text-xs text-[#A7A7A7]">
            Capture thoughts, links, documents, screenshots, ideas &amp; link
            them into a connected knowledge network.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((s) => !s)}
          className="inline-flex items-center gap-1.5 self-start rounded-2xl bg-white px-4 py-2 text-xs font-semibold text-[#121212] transition-colors hover:bg-[#1DB954] hover:text-black"
        >
          <Plus className="h-3.5 w-3.5" />
          {showAdd ? "Close Capture" : "Capture Memory"}
        </button>
      </div>

      {/* Natural Language Memory Search */}
      <div className={`${MAC_CARD} p-3 sm:p-4`}>
        <div className="flex items-center gap-2.5 rounded-2xl border border-white/[0.08] bg-[#101010] px-3.5 py-2.5 focus-within:border-[#1DB954]/60">
          <Sparkles className="h-4 w-4 shrink-0 text-[#1DB954]" />
          <input
            type="text"
            value={naturalQuery}
            onChange={(e) => setNaturalQuery(e.target.value)}
            placeholder="Ask your memory: e.g. 'what did I save about DNS or AWS IAM?'"
            className="w-full bg-transparent text-xs text-white placeholder-[#6E6E6E] focus:outline-none sm:text-sm"
          />
          {naturalQuery && (
            <button
              type="button"
              onClick={() => setNaturalQuery("")}
              className="text-[11px] text-[#7C7C7C] hover:text-white"
            >
              Clear
            </button>
          )}
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {[
            "what did I save about DNS",
            "ideas about AWS IAM",
            "Docker Compose postgres",
          ].map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setNaturalQuery(q)}
              className="inline-flex items-center gap-1 rounded-full border border-white/[0.07] bg-[#121212] px-2.5 py-1 text-[11px] text-[#A7A7A7] hover:border-[#1DB954]/40 hover:text-white"
            >
              <Search className="h-2.5 w-2.5 text-[#1DB954]" />
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Capture Form */}
      {showAdd && (
        <form
          onSubmit={handleSaveNode}
          className={`${MAC_CARD} space-y-3.5 p-5`}
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title or core idea..."
              className="sm:col-span-2 rounded-xl border border-white/[0.08] bg-[#101010] px-3.5 py-2 text-sm text-white placeholder-[#5E5E5E] focus:border-[#1DB954]/60 focus:outline-none"
            />
            <select
              value={type}
              onChange={(e) => setType(e.target.value as ThreadNodeType)}
              className="rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-2 text-xs text-white focus:outline-none"
            >
              {[
                "Thought",
                "Link",
                "Idea",
                "Learning",
                "Document",
                "Screenshot",
              ].map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <textarea
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write the thought, pasted notes, screenshot description, or takeaway..."
            className="w-full rounded-xl border border-white/[0.08] bg-[#101010] p-3.5 text-sm text-white placeholder-[#5E5E5E] focus:border-[#1DB954]/60 focus:outline-none"
          />

          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Optional URL / reference link..."
              className="rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-2 text-xs text-white focus:outline-none"
            />
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Tags (comma separated)"
              className="rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-2 text-xs text-white focus:outline-none"
            />
            <select
              value={linkToId}
              onChange={(e) => setLinkToId(e.target.value)}
              className="rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-2 text-xs text-white focus:outline-none"
            >
              <option value="">Connect to existing note (optional)</option>
              {threadNodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#121212] hover:bg-[#1DB954] hover:text-black"
            >
              Save to THREAD
            </button>
          </div>
        </form>
      )}

      {/* Knowledge Network Grid + Inspector */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-6">
          {rankedNodes.length === 0 ? (
            <div className={`${MAC_CARD} p-6 text-center text-xs text-[#7C7C7C]`}>
              No memory nodes matched that natural language query.
            </div>
          ) : (
            rankedNodes.map(({ node, score }) => {
              const selected = activeNode?.id === node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedId(node.id)}
                  className={`w-full rounded-[20px] border p-4 text-left transition-all ${
                    selected
                      ? "border-[#1DB954]/45 bg-[#1D1D1D]"
                      : "border-white/[0.07] bg-[#161616]/75 hover:border-white/[0.15]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-[#1DB954]">
                      {node.type}
                    </span>
                    <div className="flex items-center gap-2 font-mono text-[10px] text-[#7C7C7C]">
                      {naturalQuery.trim() && (
                        <span className="text-[#1DB954]">match {score}</span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Network className="h-3 w-3" />
                        {node.connections.length} links
                      </span>
                    </div>
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-white">
                    {node.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[#A7A7A7]">
                    {node.content}
                  </p>
                </button>
              );
            })
          )}
        </div>

        {/* Connected Knowledge Inspector */}
        {activeNode && (
          <div className={`${MAC_CARD} flex flex-col justify-between p-5 lg:col-span-6`}>
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#1DB954]">
                    {activeNode.type}
                  </span>
                  <h3 className="mt-1 text-lg font-semibold text-white">
                    {activeNode.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    deleteThreadNode(activeNode.id);
                    setSelectedId(null);
                    onNotify("Removed node from THREAD.");
                  }}
                  aria-label="Delete memory node"
                  className="rounded-xl p-1.5 text-[#6E6E6E] hover:bg-white/[0.06] hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <p className="whitespace-pre-line text-sm leading-relaxed text-[#D4D4D4]">
                {activeNode.content}
              </p>

              {activeNode.url && (
                <a
                  href={activeNode.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#111111] px-3 py-1.5 text-xs text-[#1DB954] hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open saved reference
                </a>
              )}

              <div className="flex flex-wrap gap-1.5">
                {activeNode.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-lg border border-white/[0.06] bg-[#111111] px-2.5 py-0.5 text-[11px] text-[#A7A7A7]"
                  >
                    #{t}
                  </span>
                ))}
              </div>

              {/* Connected Knowledge Graph Links */}
              <div className="border-t border-white/[0.07] pt-4">
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#7C7C7C]">
                  <Link2 className="h-3 w-3 text-[#1DB954]" />
                  Connected Knowledge Nodes
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {threadNodes
                    .filter((other) => other.id !== activeNode.id)
                    .map((other) => {
                      const isConnected = activeNode.connections.includes(
                        other.id
                      );
                      return (
                        <button
                          key={other.id}
                          type="button"
                          onClick={() =>
                            connectThreadNodes(activeNode.id, other.id)
                          }
                          className={`rounded-xl border px-2.5 py-1 text-[11px] transition-colors ${
                            isConnected
                              ? "border-[#1DB954]/50 bg-[#1DB954]/15 text-white"
                              : "border-white/[0.07] bg-[#111111] text-[#7C7C7C] hover:text-white"
                          }`}
                        >
                          {isConnected ? "● " : "+ "}
                          {other.title.slice(0, 32)}
                          {other.title.length > 32 ? "..." : ""}
                        </button>
                      );
                    })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
