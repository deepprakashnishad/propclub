export function copyToClipboard(text: string): void {
  if (navigator && navigator.clipboard) {
    navigator.clipboard.writeText(text)
      .then(() => {
        console.log('Text copied to clipboard:', text);
      })
      .catch(err => {
        console.error('Failed to copy text: ', err);
      });
  } else {
    // Fallback for older browsers
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed'; // Avoid scrolling to bottom
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();

    try {
      const successful = document.execCommand('copy');
      console.log(successful ? 'Fallback: Copying was successful!' : 'Fallback: Copying failed.');
    } catch (err) {
      console.error('Fallback: Unable to copy', err);
    }

    document.body.removeChild(textarea);
  }
}
