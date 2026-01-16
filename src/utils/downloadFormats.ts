/**
 * Download text as TXT file
 */
export const downloadAsTxt = (text: string, filename: string = 'extracted-text') => {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Download text as PDF file
 */
export const downloadAsPdf = async (text: string, filename: string = 'extracted-text') => {
  // Create a simple PDF using jsPDF-like approach with canvas
  const { jsPDF } = await import('jspdf');
  
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const maxWidth = pageWidth - margin * 2;
  
  // Split text into lines that fit the page width
  const lines = doc.splitTextToSize(text, maxWidth);
  
  let y = margin;
  const lineHeight = 7;
  
  lines.forEach((line: string) => {
    if (y + lineHeight > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
    doc.text(line, margin, y);
    y += lineHeight;
  });
  
  doc.save(`${filename}.pdf`);
};

/**
 * Download text as Word (DOCX) file
 */
export const downloadAsWord = async (text: string, filename: string = 'extracted-text') => {
  const { Document, Packer, Paragraph, TextRun } = await import('docx');
  
  // Split text by newlines and create paragraphs
  const paragraphs = text.split('\n').map(line => 
    new Paragraph({
      children: [
        new TextRun({
          text: line,
          size: 24, // 12pt font
        }),
      ],
    })
  );
  
  const doc = new Document({
    sections: [{
      properties: {},
      children: paragraphs,
    }],
  });
  
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.docx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
