import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { cn } from "@/lib/utils";

export const richMarkdownPlugins = {
  remarkPlugins: [remarkGfm, remarkBreaks, remarkMath],
  rehypePlugins: [rehypeKatex],
};

/** Renders implementing act text with figures, tables and equations. */
export default function RichLegalContent({ content, className }: { content: string; className?: string }) {
  return (
    <div
      className={cn(
        "legal-text prose prose-sm dark:prose-invert max-w-none",
        "prose-img:mx-auto prose-img:rounded-md prose-img:border prose-img:border-border",
        "[&_table]:block [&_table]:overflow-x-auto [&_.katex-display]:overflow-x-auto [&_.katex-display]:py-2",
        className,
      )}
    >
      <ReactMarkdown
        {...richMarkdownPlugins}
        components={{
          img: ({ src, alt }) => (
            <figure className="my-4">
              <img src={src as string} alt={alt || ""} loading="lazy" className="max-w-full h-auto" />
              {alt && <figcaption className="text-center text-xs text-muted-foreground mt-1">{alt}</figcaption>}
            </figure>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
