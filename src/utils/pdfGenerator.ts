import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Sale, AppSettings, UserProfile } from '../types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export const generateSalePDF = (sale: Sale, settings: AppSettings, seller?: UserProfile | null) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header - Company Info
  doc.setFontSize(20);
  doc.setTextColor(79, 70, 229); // Indigo-600
  doc.text(settings.companyName, 20, 20);
  
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139); // Slate-500
  let yPos = 28;
  if (settings.cnpj) {
    doc.text(`CNPJ: ${settings.cnpj}`, 20, yPos);
    yPos += 5;
  }
  if (settings.phone) {
    doc.text(`Tel: ${settings.phone}`, 20, yPos);
    yPos += 5;
  }
  if (settings.address) {
    const addressLines = doc.splitTextToSize(settings.address, 80);
    doc.text(addressLines, 20, yPos);
    yPos += addressLines.length * 5;
  }

  // Sale Info (Right side)
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42); // Slate-900
  doc.text(sale.status === 'pending' ? 'ORÇAMENTO' : 'COMPROVANTE DE VENDA', pageWidth - 20, 20, { align: 'right' });
  
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`Nº: #${sale.id?.slice(-6).toUpperCase() || 'NOVO'}`, pageWidth - 20, 28, { align: 'right' });
  doc.text(`Data: ${format(new Date(sale.createdAt), 'dd/MM/yyyy HH:mm', { locale: ptBR })}`, pageWidth - 20, 33, { align: 'right' });
  if (sale.dueDate) {
    doc.text(`Vencimento: ${format(new Date(sale.dueDate + 'T00:00:00'), 'dd/MM/yyyy', { locale: ptBR })}`, pageWidth - 20, 38, { align: 'right' });
  }
  if (sale.paymentStatus) {
    const statusMap = {
      paid: 'PAGO',
      pending: 'PENDENTE',
      overdue: 'ATRASADO'
    };
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text(`Status Pagamento: ${statusMap[sale.paymentStatus]}`, pageWidth - 20, sale.dueDate ? 43 : 38, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
  }

  // Divider
  doc.setDrawColor(226, 232, 240); // Slate-200
  doc.line(20, yPos + 5, pageWidth - 20, yPos + 5);
  yPos += 15;

  // Customer & Seller Info
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('CLIENTE', 20, yPos);
  doc.text('VENDEDOR', pageWidth / 2 + 10, yPos);
  
  yPos += 7;
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105); // Slate-600
  doc.text(sale.customerName || 'Venda Avulsa', 20, yPos);
  doc.text(seller?.displayName || 'Sistema', pageWidth / 2 + 10, yPos);
  
  if (seller?.email) {
    yPos += 5;
    doc.text(seller.email, pageWidth / 2 + 10, yPos);
  }
  if (seller?.phone) {
    yPos += 5;
    doc.text(seller.phone, pageWidth / 2 + 10, yPos);
  }

  yPos += 15;

  // Items Table
  autoTable(doc, {
    startY: yPos,
    head: [['Produto', 'Qtd', 'Preço Unit.', 'Total']],
    body: sale.items.map(item => [
      item.productName,
      item.quantity,
      `R$ ${item.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      `R$ ${(item.price * item.quantity).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
    ]),
    headStyles: { fillColor: [79, 70, 229], textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 20, right: 20 },
    styles: { fontSize: 9, cellPadding: 4 }
  });

  // Total
  const finalY = (doc as any).lastAutoTable.finalY + 10;
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.text(`TOTAL: R$ ${sale.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, pageWidth - 20, finalY, { align: 'right' });

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184); // Slate-400
  doc.setFont('helvetica', 'normal');
  const footerText = `Gerado por Integra Pro em ${format(new Date(), 'dd/MM/yyyy HH:mm')}`;
  doc.text(footerText, pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });

  // Save PDF
  const fileName = `venda-${sale.id?.slice(-6) || 'novo'}.pdf`;
  doc.save(fileName);
};
