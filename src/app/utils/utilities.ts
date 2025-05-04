import html2pdf from 'html2pdf.js';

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


export function downloadPdf(htmlContent: string, fileName: string = 'document.pdf') {
  const element = document.createElement('div');
  element.innerHTML = htmlContent;

  const opt = {
    margin:       0.5,
    filename:     fileName,
    image:        { type: 'jpeg', quality: 0.98 },
    html2canvas:  { scale: 2 },
    jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' }
  };

  html2pdf().set(opt).from(element).save();
}

export function downloadWord(htmlContent: string, fileName: string = 'document.doc') {
  const header = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' 
          xmlns:w='urn:schemas-microsoft-com:office:word' 
          xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>Export HTML to Word</title>
        <style>
          body {
            font-size: 12pt;,
            mso-font-charset: 0;
          }
        </style>
      </head>
      <body>`;
  const footer = `</body></html>`;

  const sourceHTML = header + htmlContent + footer;

  const blob = new Blob(['\ufeff', sourceHTML], {
    type: 'application/msword',
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
