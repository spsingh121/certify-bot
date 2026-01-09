import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { CertificateData } from '@/types/certificate';

export const generateCertificateId = (): string => {
  const prefix = 'CERT';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const generateCertificatePDF = async (data: CertificateData): Promise<Blob> => {
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  // Background
  pdf.setFillColor(252, 250, 245);
  pdf.rect(0, 0, pageWidth, pageHeight, 'F');

  // Decorative border
  pdf.setDrawColor(180, 140, 60);
  pdf.setLineWidth(2);
  pdf.rect(10, 10, pageWidth - 20, pageHeight - 20);
  
  pdf.setLineWidth(0.5);
  pdf.rect(15, 15, pageWidth - 30, pageHeight - 30);

  // Corner decorations
  const cornerSize = 15;
  pdf.setLineWidth(1);
  
  // Top-left
  pdf.line(10, 25, 25, 25);
  pdf.line(25, 10, 25, 25);
  
  // Top-right
  pdf.line(pageWidth - 10, 25, pageWidth - 25, 25);
  pdf.line(pageWidth - 25, 10, pageWidth - 25, 25);
  
  // Bottom-left
  pdf.line(10, pageHeight - 25, 25, pageHeight - 25);
  pdf.line(25, pageHeight - 10, 25, pageHeight - 25);
  
  // Bottom-right
  pdf.line(pageWidth - 10, pageHeight - 25, pageWidth - 25, pageHeight - 25);
  pdf.line(pageWidth - 25, pageHeight - 10, pageWidth - 25, pageHeight - 25);

  // Title
  pdf.setFont('times', 'bold');
  pdf.setFontSize(36);
  pdf.setTextColor(50, 50, 80);
  pdf.text('CERTIFICATE', pageWidth / 2, 40, { align: 'center' });
  
  pdf.setFontSize(18);
  pdf.setFont('times', 'normal');
  pdf.text('OF INTERNSHIP COMPLETION', pageWidth / 2, 52, { align: 'center' });

  // Decorative line under title
  pdf.setDrawColor(180, 140, 60);
  pdf.setLineWidth(0.5);
  pdf.line(pageWidth / 2 - 60, 58, pageWidth / 2 + 60, 58);

  // Main content
  pdf.setFont('times', 'normal');
  pdf.setFontSize(14);
  pdf.setTextColor(60, 60, 60);
  pdf.text('This is to certify that', pageWidth / 2, 75, { align: 'center' });

  // Intern Name
  pdf.setFont('times', 'bold');
  pdf.setFontSize(28);
  pdf.setTextColor(40, 60, 100);
  pdf.text(data.internName.toUpperCase(), pageWidth / 2, 90, { align: 'center' });

  // Underline for name
  const nameWidth = pdf.getTextWidth(data.internName.toUpperCase());
  pdf.setDrawColor(180, 140, 60);
  pdf.setLineWidth(0.3);
  pdf.line(pageWidth / 2 - nameWidth / 2, 93, pageWidth / 2 + nameWidth / 2, 93);

  // Details
  pdf.setFont('times', 'normal');
  pdf.setFontSize(13);
  pdf.setTextColor(60, 60, 60);
  
  const detailsY = 105;
  const lineHeight = 8;
  
  pdf.text('has successfully completed an internship in', pageWidth / 2, detailsY, { align: 'center' });
  
  pdf.setFont('times', 'bold');
  pdf.setTextColor(40, 60, 100);
  pdf.text(data.internshipDomain, pageWidth / 2, detailsY + lineHeight, { align: 'center' });
  
  pdf.setFont('times', 'normal');
  pdf.setTextColor(60, 60, 60);
  pdf.text('at', pageWidth / 2, detailsY + lineHeight * 2, { align: 'center' });
  
  pdf.setFont('times', 'bold');
  pdf.setTextColor(40, 60, 100);
  pdf.text(data.organizationName, pageWidth / 2, detailsY + lineHeight * 3, { align: 'center' });
  
  pdf.setFont('times', 'normal');
  pdf.setTextColor(60, 60, 60);
  const durationText = `from ${formatDate(data.startDate)} to ${formatDate(data.endDate)}`;
  pdf.text(durationText, pageWidth / 2, detailsY + lineHeight * 4.5, { align: 'center' });

  // Signature section
  const signY = pageHeight - 55;
  
  // Signature line
  pdf.setDrawColor(100, 100, 100);
  pdf.setLineWidth(0.3);
  pdf.line(pageWidth / 2 - 40, signY, pageWidth / 2 + 40, signY);
  
  pdf.setFont('times', 'bold');
  pdf.setFontSize(12);
  pdf.setTextColor(40, 40, 40);
  pdf.text(data.signatoryName, pageWidth / 2, signY + 6, { align: 'center' });
  
  pdf.setFont('times', 'italic');
  pdf.setFontSize(10);
  pdf.setTextColor(80, 80, 80);
  pdf.text(data.signatoryDesignation, pageWidth / 2, signY + 12, { align: 'center' });

  // Issue date and Certificate ID
  pdf.setFont('times', 'normal');
  pdf.setFontSize(9);
  pdf.setTextColor(100, 100, 100);
  pdf.text(`Issue Date: ${formatDate(data.issueDate)}`, 25, pageHeight - 22);
  pdf.text(`Certificate ID: ${data.certificateId}`, pageWidth - 25, pageHeight - 22, { align: 'right' });

  // QR Code
  try {
    const verificationUrl = `https://verify.example.com/cert/${data.certificateId}`;
    const qrDataUrl = await QRCode.toDataURL(verificationUrl, {
      width: 100,
      margin: 1,
      color: {
        dark: '#2A3C64',
        light: '#FCF9F5',
      },
    });
    pdf.addImage(qrDataUrl, 'PNG', pageWidth - 45, pageHeight - 50, 22, 22);
    pdf.setFontSize(7);
    pdf.text('Scan to verify', pageWidth - 34, pageHeight - 26, { align: 'center' });
  } catch (error) {
    console.log('QR code generation failed, continuing without it');
  }

  return pdf.output('blob');
};

export const downloadPDF = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
