import { jsPDF } from 'https://esm.sh/jspdf@2.5.1';

export const generatePDF = (childName: string, theme: string, images: string[]) => {
  // A4 size: 210 x 297 mm
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // --- COVER PAGE ---
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Decorative Border
  doc.setLineWidth(1);
  doc.setDrawColor(0, 0, 0);
  doc.rect(10, 10, pageWidth - 20, pageHeight - 20);
  
  // Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(40);
  doc.text(`${childName}'s`, pageWidth / 2, 80, { align: 'center' });
  
  doc.setFontSize(30);
  doc.text(`Coloring Book`, pageWidth / 2, 100, { align: 'center' });

  doc.setFontSize(20);
  doc.setFont("helvetica", "normal");
  doc.text(`Theme: ${theme}`, pageWidth / 2, 130, { align: 'center' });

  doc.setFontSize(12);
  doc.text("Created with DreamColor AI", pageWidth / 2, 250, { align: 'center' });

  // --- IMAGE PAGES ---
  images.forEach((imgData, index) => {
    doc.addPage();
    
    // Page number
    doc.setFontSize(10);
    doc.text(`Page ${index + 1}`, pageWidth / 2, 285, { align: 'center' });

    // Add Image
    // Fit to page with margin
    const margin = 15;
    const maxImgWidth = pageWidth - (margin * 2);
    const maxImgHeight = pageHeight - (margin * 2) - 20; // Space for page number

    // We assume 3:4 aspect ratio from generation
    const imgWidth = maxImgWidth;
    const imgHeight = (maxImgWidth / 3) * 4;

    // Center vertically
    const yPos = (pageHeight - imgHeight) / 2;

    try {
      doc.addImage(imgData, 'PNG', margin, yPos, imgWidth, imgHeight);
    } catch (e) {
      console.error("Error adding image to PDF", e);
      doc.text("Image could not be loaded.", pageWidth/2, pageHeight/2, {align: 'center'});
    }
  });

  doc.save(`${childName}_${theme.replace(/\s+/g, '_')}_ColoringBook.pdf`);
};