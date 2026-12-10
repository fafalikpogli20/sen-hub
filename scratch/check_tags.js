const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

// Check all HTML tags for nesting issues
const voidTags = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 
  'link', 'meta', 'param', 'source', 'track', 'wbr'
]);

const tagRegex = /<\/?([a-z0-9-]+)(?:\s+[^>]*)?>/gi;
const stack = [];
let match;
let errCount = 0;

while ((match = tagRegex.exec(html)) !== null) {
  const full = match[0];
  const tag = match[1].toLowerCase();
  const isClosing = full.startsWith('</');
  const isSelfClosing = full.endsWith('/>') || voidTags.has(tag);

  if (isSelfClosing) continue;

  if (isClosing) {
    if (stack.length === 0) {
      console.log(`Closing tag </${tag}> with empty stack at char ${match.index}`);
      errCount++;
      continue;
    }
    const last = stack.pop();
    if (last.tag !== tag) {
      // Find if last exists in stack
      console.log(`Tag mismatch: expected </${last.tag}> (opened at ${last.index}), but found </${tag}> at ${match.index}`);
      errCount++;
      if (errCount > 15) break;
    }
  } else {
    stack.push({ tag, index: match.index });
  }
}

console.log('Finished tag check. Unclosed tags remaining on stack:', stack.length);
if (stack.length > 0) {
  console.log('Unclosed tags:', stack.slice(-10));
}
