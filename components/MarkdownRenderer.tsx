
import React from 'react';

interface MarkdownRendererProps {
  text: string;
}

// Helper function to convert an HTML string into plain text.
// This ensures that the text spoken by the TTS engine matches the rendered content.
export const htmlToText = (html: string): string => {
  try {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html.replace(/<br\s*\/?>/gi, ' '); // Replace <br> with space for better flow
    return tempDiv.textContent || tempDiv.innerText || '';
  } catch (e) {
    console.error("Could not convert HTML to text", e);
    return ''; // Return empty string or some fallback
  }
};


// Process inline markdown elements like bold, italic, code.
const processInlineMarkdown = (line: string): string => {
    return line
        // Bold: **text**
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        // Italic: *text* (using negative lookarounds to avoid matching bold)
        .replace(/(?<!\*)\*(?!\s)(.*?[^\s])\*(?!\*)/g, '<em>$1</em>')
        // Code: `text`
        .replace(/`(.*?)`/g, '<code class="bg-slate-800 rounded-md px-1.5 py-1 text-sm font-mono">$1</code>');
};

// Converts a markdown string to an HTML string.
// This function is exported to be used by the text-to-speech engine for consistency.
export const convertMarkdownToHtml = (markdown: string): string => {
    const lines = markdown.trim().split('\n');
    let html = '';
    let inList = false;
    let currentParagraphLines: string[] = [];

    const flushParagraph = () => {
        if (currentParagraphLines.length > 0) {
            // Join lines with <br /> to preserve soft line breaks within a paragraph
            const paragraphContent = currentParagraphLines.join('<br />');
            html += `<p>${processInlineMarkdown(paragraphContent)}</p>`;
            currentParagraphLines = [];
        }
    };

    lines.forEach((line) => {
        const isListItem = /^\s*[-*]\s/.test(line);

        if (isListItem) {
            flushParagraph(); // End any open paragraph
            if (!inList) {
                html += '<ul>';
                inList = true;
            }
            const listItemContent = line.replace(/^\s*[-*]\s/, '');
            html += `<li>${processInlineMarkdown(listItemContent)}</li>`;
        } else if (line.trim() === '') {
            // Blank line signals a block break
            flushParagraph();
            if (inList) {
                html += '</ul>';
                inList = false;
            }
        } else {
            // This line is part of a paragraph
            if (inList) {
                html += '</ul>'; // End list if we encounter a regular text line
                inList = false;
            }
            currentParagraphLines.push(line);
        }
    });

    // Flush any remaining content at the end of the text
    flushParagraph();
    if (inList) {
        html += '</ul>';
    }

    return html;
};

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ text }) => {
  const html = convertMarkdownToHtml(text);
  return <div className="markdown-content text-slate-50 leading-relaxed" dangerouslySetInnerHTML={{ __html: html }} />;
};

export default MarkdownRenderer;
