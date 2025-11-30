/**
 * A shared core function for sanitizing and styling text.
 * Supports: **bold**
 * Sanitizes against basic XSS by escaping HTML tags first, then applying markdown.
 */
function sanitizeAndStyle(text: string | undefined | null): string {
    if (!text) return '';
    return text
        // 1. Sanitize to prevent XSS by escaping HTML special characters.
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;')
        // 2. Convert markdown **bold** to <strong> tags. The content inside is already sanitized.
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
}

/**
 * For use with React's `dangerouslySetInnerHTML`.
 * Converts newlines to <br> for HTML display.
 * @param text The markdown text to convert.
 * @returns An object suitable for `dangerouslySetInnerHTML`.
 */
export const simpleMarkdownToHtml = (text: string | undefined | null): { __html: string } => {
    if (!text) return { __html: '' };
    const processedText = sanitizeAndStyle(text).replace(/\n/g, '<br />');
    return { __html: processedText };
};


/**
 * For use when building an HTML string.
 * It does not convert newlines, assuming CSS `white-space` will be used to handle them.
 * @param text The markdown text to convert.
 * @returns A sanitized HTML string.
 */
export const simpleMarkdownToString = (text: string | undefined | null): string => {
    return sanitizeAndStyle(text);
};
