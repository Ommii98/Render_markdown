const fs = require('fs');
const marked = require('marked');

// Read markdown from code.md
const markdownString = fs.readFileSync('code.md', 'utf-8');

// Render to HTML
const htmlString = marked.parse(markdownString);

// Write to output.html
fs.writeFileSync('output.html', htmlString);

console.log('Successfully rendered code.md to output.html:');
console.log(htmlString);
