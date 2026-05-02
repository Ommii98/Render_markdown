document.addEventListener('DOMContentLoaded', () => {
  const markdownInput = document.getElementById('markdown-input');
  const renderBtn = document.getElementById('render-btn');
  const cleanupHtmlCheckbox = document.getElementById('cleanup-html');
  const useGfmCheckbox = document.getElementById('use-gfm');
  
  const previewContainer = document.getElementById('preview');
  const rawHtmlContainer = document.getElementById('raw-html-code');
  
  const copyHtmlBtn = document.getElementById('copy-html-btn');
  const copyRichBtn = document.getElementById('copy-rich-btn');
  
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');
  
  const toast = document.getElementById('toast');

  // Initialize Highlight.js
  if (window.hljs) {
    hljs.configure({ ignoreUnescapedHTML: true });
  }

  // Pre-fill some markdown for demonstration
  const demoMarkdown = `# Welcome to Markdown Studio ✨

This is a premium, client-side markdown renderer.

## Features
- **Real-time** parsing using \`marked.js\`
- Secure HTML sanitization via \`DOMPurify\`
- Seamless copying of Raw HTML and Rich Text
- Beautiful syntax highlighting
- Dark mode glassmorphism UI

### Code Example
\`\`\`javascript
function greet(name) {
  return \`Hello, \${name}!\`;
}
console.log(greet("World"));
\`\`\`

> "A well-designed UI makes every tool better."
`;

  markdownInput.value = demoMarkdown;

  // Render function
  function renderMarkdown() {
    const rawMarkdown = markdownInput.value;
    
    if (!rawMarkdown.trim()) {
      previewContainer.innerHTML = '<div class="placeholder-text">Enter some markdown to see the preview...</div>';
      rawHtmlContainer.textContent = '';
      return;
    }

    // Configure marked options based on GFM checkbox
    marked.setOptions({
      gfm: useGfmCheckbox.checked,
      breaks: useGfmCheckbox.checked,
    });

    try {
      // Parse markdown to HTML
      let htmlOutput = marked.parse(rawMarkdown);

      // Sanitize HTML if checkbox is checked
      if (cleanupHtmlCheckbox.checked && window.DOMPurify) {
        htmlOutput = DOMPurify.sanitize(htmlOutput);
      }

      // Update Preview
      previewContainer.innerHTML = htmlOutput;
      
      // Apply syntax highlighting to code blocks in preview
      previewContainer.querySelectorAll('pre code').forEach((block) => {
        if (window.hljs) {
          hljs.highlightElement(block);
        }
      });

      // Update Raw HTML
      rawHtmlContainer.textContent = htmlOutput;
      // Highlight the raw HTML syntax
      if (window.hljs) {
        delete rawHtmlContainer.dataset.highlighted;
        hljs.highlightElement(rawHtmlContainer);
      }
      
    } catch (error) {
      console.error('Error rendering markdown:', error);
      previewContainer.innerHTML = `<div style="color: #ef4444; padding: 1rem;">Error parsing markdown: ${error.message}</div>`;
    }
  }

  // Event Listeners
  renderBtn.addEventListener('click', () => {
    // Add click animation
    renderBtn.style.transform = 'scale(0.95)';
    setTimeout(() => renderBtn.style.transform = '', 150);
    renderMarkdown();
  });

  // Tab switching logic
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active class from all
      tabBtns.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));
      
      // Add active class to clicked tab and corresponding pane
      btn.classList.add('active');
      const targetId = btn.getAttribute('data-target');
      document.getElementById(targetId).classList.add('active');
    });
  });

  // Show Toast Notification
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }

  // Copy HTML Button
  copyHtmlBtn.addEventListener('click', async () => {
    const rawHtml = document.getElementById('raw-html-code').textContent;
    if (!rawHtml) return showToast('Nothing to copy!');
    
    try {
      await navigator.clipboard.writeText(rawHtml);
      showToast('HTML copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy text: ', err);
      showToast('Failed to copy HTML');
    }
  });

  // Copy Rich Text Button
  copyRichBtn.addEventListener('click', async () => {
    if (!previewContainer.innerHTML.trim() || previewContainer.querySelector('.placeholder-text')) {
      return showToast('Nothing to copy!');
    }

    try {
      // We create blobs for both plain text and rich HTML
      const htmlBlob = new Blob([previewContainer.innerHTML], { type: 'text/html' });
      const textBlob = new Blob([previewContainer.innerText], { type: 'text/plain' });
      
      const clipboardItem = new ClipboardItem({
        'text/html': htmlBlob,
        'text/plain': textBlob
      });
      
      await navigator.clipboard.write([clipboardItem]);
      showToast('Rich text copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy rich text: ', err);
      // Fallback for some browsers that don't support ClipboardItem fully
      try {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(previewContainer);
        selection.removeAllRanges();
        selection.addRange(range);
        document.execCommand('copy');
        selection.removeAllRanges();
        showToast('Rich text copied to clipboard!');
      } catch (fallbackErr) {
        showToast('Failed to copy rich text');
      }
    }
  });

  // Render on initial load to show demo
  renderMarkdown();
});
