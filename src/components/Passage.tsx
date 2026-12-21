import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

// Renders the answer the way each AI formatted it (headings, lists, tables): the format is part of the clue.
export function Passage({ text, plain }: { text: string; plain: boolean }) {
  return (
    <blockquote
      data-testid="passage"
      className="passage rounded-2xl border border-stone-200 bg-white p-5 text-[15px] leading-relaxed text-stone-800 shadow-sm"
    >
      {plain ? (
        <p>{text}</p>
      ) : (
        <Markdown remarkPlugins={[remarkGfm]} disallowedElements={["a", "img"]} unwrapDisallowed>
          {text}
        </Markdown>
      )}
    </blockquote>
  );
}
