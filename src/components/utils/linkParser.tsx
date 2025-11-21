
import React from 'react';

/**
 * Parses text to identify URLs and markdown-style links and converts them to React elements with anchor tags
 * @param text The text to parse for links
 * @returns An array of React elements (text and links)
 */
export const parseLinks = (text: string | null | undefined): React.ReactNode[] => {
  if (!text) return [];
  
  // Regular expression to match markdown-style links [text](url)
  const markdownLinkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  
  // Regular expression to match plain URLs
  const urlRegex = /(https?:\/\/[^\s]+|www\.[^\s]+)/g;
  
  // Create a copy of text that we'll process
  let processedText = text;
  const result: React.ReactNode[] = [];
  
  // First, process markdown-style links
  let lastIndex = 0;
  const matches = Array.from(text.matchAll(markdownLinkRegex));
  
  if (matches.length === 0) {
    // No markdown links found, process plain URLs
    return processPlainUrls(text);
  }
  
  // Process each markdown link match
  matches.forEach((match, i) => {
    const matchIndex = match.index as number;
    const fullMatch = match[0]; // The entire [text](url)
    const linkText = match[1]; // The text inside []
    const url = match[2]; // The URL inside ()
    
    // Add text before the match
    if (matchIndex > lastIndex) {
      const textBefore = text.substring(lastIndex, matchIndex);
      // Process any plain URLs in the text before this markdown link
      result.push(...processPlainUrls(textBefore));
    }
    
    // Add the markdown link as an anchor element
    let href = url;
    if (href.startsWith('www.')) {
      href = 'https://' + href;
    }
    
    result.push(
      <a 
        key={`mdlink-${i}`}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary hover:underline"
        onClick={(e) => e.stopPropagation()}
      >
        {linkText}
      </a>
    );
    
    lastIndex = matchIndex + fullMatch.length;
  });
  
  // Add any remaining text after the last match
  if (lastIndex < text.length) {
    const textAfter = text.substring(lastIndex);
    // Process any plain URLs in the remaining text
    result.push(...processPlainUrls(textAfter));
  }
  
  return result;
};

/**
 * Helper function to process plain URLs in text
 * @param text The text to parse for plain URLs
 * @returns An array of React elements (text and links)
 */
const processPlainUrls = (text: string): React.ReactNode[] => {
  const urlRegex = /(https?:\/\/[^\s]+|www\.[^\s]+)/g;
  const matches = Array.from(text.matchAll(urlRegex));
  
  if (matches.length === 0) return [text]; // No URLs found, return plain text
  
  const result: React.ReactNode[] = [];
  let lastIndex = 0;
  
  // Process each plain URL match
  matches.forEach((match, i) => {
    const matchIndex = match.index as number;
    const url = match[0];
    
    // Add text before the match
    if (matchIndex > lastIndex) {
      result.push(
        <span key={`text-${i}`}>{text.substring(lastIndex, matchIndex)}</span>
      );
    }
    
    // Add the link
    let href = url;
    if (href.startsWith('www.')) {
      href = 'https://' + href;
    }
    
    result.push(
      <a 
        key={`link-${i}`}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary hover:underline"
        onClick={(e) => e.stopPropagation()}
      >
        {url}
      </a>
    );
    
    lastIndex = matchIndex + url.length;
  });
  
  // Add any remaining text after the last match
  if (lastIndex < text.length) {
    result.push(
      <span key={`text-${matches.length}`}>
        {text.substring(lastIndex)}
      </span>
    );
  }
  
  return result;
};
