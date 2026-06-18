import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Copy, Check, Terminal } from "lucide-react";

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <div className="prose prose-slate max-w-none dark:prose-invert text-[15px] leading-relaxed space-y-3 font-sans">
      <ReactMarkdown
        components={{
          // Header formatting
          h1: ({ children }) => (
            <h1 className="text-xl md:text-2xl font-display font-bold text-slate-800 dark:text-slate-100 mt-5 mb-2.5 tracking-tight border-b border-slate-100 dark:border-slate-800/60 pb-1.5">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-lg md:text-xl font-display font-semibold text-slate-800 dark:text-slate-100 mt-4 mb-2 tracking-tight">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-base md:text-lg font-display font-medium text-slate-800 dark:text-slate-200 mt-3 mb-1.5">
              {children}
            </h3>
          ),
          // Paragraph formatting
          p: ({ children }) => (
            <p className="text-slate-700 dark:text-slate-300 mb-3 last:mb-0 break-words font-sans">
              {children}
            </p>
          ),
          // Links styling
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noreferrer noopener"
              className="text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-350 underline underline-offset-4 transition-colors font-medium"
            >
              {children}
            </a>
          ),
          // Strong highlighting
          strong: ({ children }) => (
            <strong className="font-semibold text-slate-900 dark:text-slate-50 font-sans">
              {children}
            </strong>
          ),
          // Blockquotes
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-amber-500/80 bg-slate-50 dark:bg-slate-900/40 pl-4 py-2 pr-2 my-4 rounded-r-md text-slate-600 dark:text-slate-450 italic">
              {children}
            </blockquote>
          ),
          // Lists
          ul: ({ children }) => (
            <ul className="list-disc list-inside pl-5 mb-4 space-y-1 text-slate-700 dark:text-slate-300">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-inside pl-5 mb-4 space-y-1 text-slate-700 dark:text-slate-300">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="mb-0.5 last:mb-0 text-slate-700 dark:text-slate-300">
              {children}
            </li>
          ),
          // Tables
          table: ({ children }) => (
            <div className="overflow-x-auto my-5 rounded-lg border border-slate-200 dark:border-slate-800 max-w-full">
              <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-slate-50 dark:bg-slate-900/60 font-medium">
              {children}
            </thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {children}
            </tbody>
          ),
          tr: ({ children }) => <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20">{children}</tr>,
          th: ({ children }) => (
            <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-505 dark:text-slate-400 uppercase tracking-wider">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 whitespace-normal">
              {children}
            </td>
          ),
          // Custom code block styling with quick-copy capabilities
          code: ({ className, children, ...props }) => {
            const match = /language-(\w+)/.exec(className || "");
            const languageName = match ? match[1] : "code";
            const codeString = String(children).replace(/\n$/, "");

            if (match) {
              return <CodeBlock language={languageName} code={codeString} />;
            }
            return (
              <code
                className="bg-slate-100/90 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 px-1.5 py-0.5 rounded text-[13.5px] font-mono break-all"
                {...props}
              >
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

// Separate component to handle code state properly
interface CodeBlockProps {
  language: string;
  code: string;
}

function CodeBlock({ language, code }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy code block: ", err);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 overflow-hidden my-4 bg-slate-950 text-slate-100 font-mono shadow-md">
      {/* Header bar of code block */}
      <div className="flex items-center justify-between px-4 py-2 bg-slate-900/90 border-b border-slate-800 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <Terminal className="w-3.5 h-3.5 text-slate-400" />
          <span className="capitalize">{language}</span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 py-1 px-2.5 rounded hover:bg-slate-800 hover:text-white transition-all text-xs"
          title="Copy Code"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-450" />
              <span className="text-emerald-450 font-medium">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code contents block */}
      <div className="p-4 overflow-x-auto text-[13.5px] leading-relaxed select-text">
        <pre className="m-0 bg-transparent p-0 select-text">
          <code className="bg-transparent text-slate-100 p-0 block font-mono select-text">
            {code}
          </code>
        </pre>
      </div>
    </div>
  );
}
