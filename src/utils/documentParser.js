import * as pdfjsLib from 'pdfjs-dist';

const PDF_WORKER_SRC = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER_SRC;

function arrayBufferToText(buf) {
  const decoder = new TextDecoder('utf-8');
  return decoder.decode(buf);
}

export async function parseFile(file) {
  const ext = file.name.split('.').pop().toLowerCase();

  if (ext === 'txt') {
    return parseTxt(file);
  }

  if (ext === 'pdf') {
    return parsePdf(file);
  }

  throw new Error('Unsupported file type. Please upload a .txt or .pdf file.');
}

async function parseTxt(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const text = reader.result;
      resolve(text);
    };

    reader.onerror = () => reject(new Error('Failed to read TXT file.'));
    reader.readAsText(file);
  });
}

export async function parsePdf(file) {
  const arrayBuffer = await file.arrayBuffer();
  const pdfData = new Uint8Array(arrayBuffer);

  const pdf = await pdfjsLib.getDocument({ data: pdfData }).promise;

  let fullText = '';

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items.map((item) => item.str).join(' ');
    fullText += pageText + '\n\n';
  }

  return fullText.trim();
}
