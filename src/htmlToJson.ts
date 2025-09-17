import { JSDOM } from 'jsdom';

interface HtmlNode {
  tagName?: string;
  attributes?: Record<string, string>;
  textContent?: string;
  children?: HtmlNode[];
}

interface ConversionOptions {
  includeAttributes?: boolean;
  includeTextNodes?: boolean;
  preserveWhitespace?: boolean;
  maxDepth?: number;
  excludeTags?: string[];
}

/**
 * Converts HTML string to JSON representation
 * @param html - HTML string to convert
 * @param options - Configuration options for conversion
 * @returns JSON representation of the HTML structure
 */
export function htmlToJson(html: string, options: ConversionOptions = {}): HtmlNode {
  const {
    includeAttributes = true,
    includeTextNodes = true,
    preserveWhitespace = false,
    maxDepth = Infinity,
    excludeTags = ['script', 'style', 'noscript']
  } = options;

  // Parse HTML using JSDOM
  const dom = new JSDOM(html);
  const document = dom.window.document;
  
  function nodeToJson(node: Node, depth: number = 0): HtmlNode | null {
    // Check depth limit
    if (depth > maxDepth) {
      return null;
    }

    // Handle element nodes
    if (node.nodeType === dom.window.Node.ELEMENT_NODE) {
      const element = node as Element;
      const tagName = element.tagName.toLowerCase();
      
      // Skip excluded tags
      if (excludeTags.includes(tagName)) {
        return null;
      }

      const result: HtmlNode = {
        tagName: tagName
      };

      // Add attributes if requested
      if (includeAttributes && element.attributes.length > 0) {
        result.attributes = {};
        for (let i = 0; i < element.attributes.length; i++) {
          const attr = element.attributes[i];
          result.attributes[attr.name] = attr.value;
        }
      }

      // Process child nodes - separate elements from text
      const children: HtmlNode[] = [];
      let combinedTextContent = '';
      
      for (let i = 0; i < element.childNodes.length; i++) {
        const child = element.childNodes[i];
        
        if (child.nodeType === dom.window.Node.ELEMENT_NODE) {
          const childJson = nodeToJson(child, depth + 1);
          if (childJson) {
            children.push(childJson);
          }
        } else if (child.nodeType === dom.window.Node.TEXT_NODE && includeTextNodes) {
          const textContent = preserveWhitespace 
            ? child.textContent || ''
            : (child.textContent || '').trim();
          
          if (textContent) {
            combinedTextContent += (combinedTextContent ? ' ' : '') + textContent;
          }
        }
      }

      // If this is a leaf node (no element children) and has text content, add it
      if (children.length === 0 && combinedTextContent) {
        result.textContent = combinedTextContent;
      }
      
      // Only add children if there are element children
      if (children.length > 0) {
        result.children = children;
      }

      return result;
    }

    return null;
  }

  // Start conversion from document body or entire document
  const rootElement = document.body || document.documentElement;
  const result = nodeToJson(rootElement);
  
  return result || { tagName: 'empty' };
}

/**
 * Simplified version that extracts specific data from HTML
 * @param html - HTML string to parse
 * @param selectors - CSS selectors to extract data from
 * @returns Object with extracted data
 */
export function extractDataFromHtml(html: string, selectors: Record<string, string>): Record<string, string | string[]> {
  const dom = new JSDOM(html);
  const document = dom.window.document;
  const result: Record<string, string | string[]> = {};

  for (const [key, selector] of Object.entries(selectors)) {
    const elements = document.querySelectorAll(selector);
    
    if (elements.length === 0) {
      result[key] = '';
    } else if (elements.length === 1) {
      result[key] = elements[0].textContent?.trim() || '';
    } else {
      result[key] = Array.from(elements).map(el => el.textContent?.trim() || '');
    }
  }

  return result;
}

/**
 * Extract Amazon product data from HTML
 * @param html - Amazon product page HTML
 * @returns Structured product data
 */
export function extractAmazonProductData(html: string) {
  const selectors = {
    title: '#productTitle',
    price: '.a-price-whole, .a-offscreen',
    rating: '.a-icon-alt',
    reviewCount: '[data-hook="total-review-count"]',
    availability: '#availability span',
    description: '#feature-bullets ul li span',
    images: '#landingImage, .a-dynamic-image',
    breadcrumbs: '#wayfinding-breadcrumbs_feature_div a',
    features: '#feature-bullets li',
    specifications: '#productDetails_techSpec_section_1 tr'
  };

  return extractDataFromHtml(html, selectors);
}
