import jsPDF from "jspdf";
import { format } from "date-fns";
import logoPath from "@assets/pergonia_logo_transparent.png";

export const DEFAULT_GARANTIAS_TEMPLATE = `1. Garantía en mano de obra: 1 año a partir de la fecha de entrega y recepción de los trabajos ejecutados.
2. Garantía en materiales y equipos: conforme a la garantía directa de cada fabricante.
3. Exclusiones: la garantía no cubre daños ocasionados por mal uso, falta de mantenimiento, alteraciones realizadas por terceros o fenómenos naturales extraordinarios.
4. Para hacer válida la garantía es indispensable presentar este documento y estar al corriente en los pagos acordados.`;

export const DEFAULT_CONDICIONES_PAGO_TEMPLATE = `• 50% de anticipo al autorizar la cotización para programación de obra y compra de materiales.
• 30% de avance conforme al progreso de los trabajos en sitio.
• 20% restante contra entrega y recepción de la obra terminada.
• Los trabajos adicionales no contemplados en esta propuesta se cotizarán por separado previa autorización del cliente.
• Precios expresados en moneda nacional (MXN). Vigencia de cotización: 30 días naturales.`;

const OLIVE: [number, number, number]  = [74, 94, 48];
const GOLD: [number, number, number]   = [201, 169, 98];
const CREAM: [number, number, number]  = [245, 240, 232];
const DARK: [number, number, number]   = [40, 40, 40];
const GRAY: [number, number, number]   = [110, 110, 110];
const WHITE: [number, number, number]  = [255, 255, 255];

export async function loadPergoniaLogoDataUrl(): Promise<string | null> {
  try {
    const img = new Image();
    img.crossOrigin = "anonymous";
    return await new Promise<string>((res, rej) => {
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = img.width;
        c.height = img.height;
        c.getContext("2d")!.drawImage(img, 0, 0);
        res(c.toDataURL("image/png"));
      };
      img.onerror = rej;
      img.src = logoPath;
    });
  } catch {
    return null;
  }
}

function drawLetterheadHeader(
  pdf: jsPDF,
  logoData: string | null,
  badgeTitle: string,
  metaLines: string[]
) {
  const W = pdf.internal.pageSize.getWidth();
  const M = 14;

  pdf.setFillColor(...OLIVE);
  pdf.rect(0, 0, W, 36, "F");

  pdf.setFillColor(...GOLD);
  pdf.rect(0, 36, W, 1.5, "F");

  if (logoData) {
    pdf.addImage(logoData, "PNG", M, 5, 26, 26);
  }

  pdf.setTextColor(...WHITE);
  pdf.setFontSize(15);
  pdf.setFont("helvetica", "bold");
  pdf.text("PERGONIA", M + 30, 14);

  pdf.setFontSize(9);
  pdf.setFont("helvetica", "normal");
  pdf.text("ARQUITECTURA EXTERIOR", M + 30, 19);

  pdf.setFontSize(8);
  pdf.setTextColor(230, 220, 200);
  pdf.setFontSize(7);
  pdf.text("Tel. 871 338 1861  ·  www.pergonia.com", M + 30, 31);

  pdf.setTextColor(...GOLD);
  pdf.setFontSize(10);
  pdf.setFont("helvetica", "bold");
  pdf.text(badgeTitle, W - M, 15, { align: "right" });

  pdf.setFontSize(8);
  pdf.setFont("helvetica", "normal");
  pdf.setTextColor(230, 220, 200);
  metaLines.forEach((line, idx) => {
    pdf.text(line, W - M, 21 + idx * 5, { align: "right" });
  });
}

function drawLetterheadFooter(pdf: jsPDF, subline?: string) {
  const W = pdf.internal.pageSize.getWidth();
  const H = pdf.internal.pageSize.getHeight();
  const footerY = H - 14;

  pdf.setFillColor(...OLIVE);
  pdf.rect(0, footerY, W, 14, "F");
  pdf.setFillColor(...GOLD);
  pdf.rect(0, footerY, W, 1, "F");

  pdf.setTextColor(230, 220, 200);
  pdf.setFontSize(8);
  pdf.setFont("helvetica", "normal");
  pdf.text("Pergonia — Arquitectura Exterior  ·  Torreón, Coahuila  ·  Tel. 871 338 1861", W / 2, footerY + 6, { align: "center" });
  pdf.text(subline || "Documento oficial emitido en hoja membretada de Pergonia.", W / 2, footerY + 11, { align: "center" });
}

function renderMultilineSection(
  pdf: jsPDF,
  title: string,
  text: string,
  startY: number,
  logoData: string | null,
  badgeTitle: string,
  metaLines: string[]
): number {
  const W = pdf.internal.pageSize.getWidth();
  const H = pdf.internal.pageSize.getHeight();
  const M = 14;
  let y = startY;

  const ensureSpace = (needed: number) => {
    if (y + needed > H - 22) {
      drawLetterheadFooter(pdf);
      pdf.addPage();
      drawLetterheadHeader(pdf, logoData, badgeTitle, metaLines);
      y = 46;
    }
  };

  ensureSpace(20);
  pdf.setFillColor(...OLIVE);
  pdf.roundedRect(M, y, W - 2 * M, 7.5, 1, 1, "F");
  pdf.setTextColor(...WHITE);
  pdf.setFontSize(9.5);
  pdf.setFont("helvetica", "bold");
  pdf.text(title, M + 3.5, y + 5.2);
  y += 12;

  pdf.setTextColor(...DARK);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);

  const paragraphs = text.replace(/\r\n/g, "\n").split("\n");
  paragraphs.forEach((paragraph) => {
    const trimmed = paragraph.trim();
    if (!trimmed) {
      y += 3.5;
      return;
    }
    const wrapped = pdf.splitTextToSize(trimmed, W - 2 * M - 6);
    wrapped.forEach((line: string) => {
      ensureSpace(6);
      pdf.setTextColor(...DARK);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.text(line, M + 3, y);
      y += 5;
    });
    y += 1.5;
  });

  return y + 4;
}

export interface LetterheadTermsPageOptions {
  title?: string;
  badgeTitle?: string;
  folioLabel?: string;
  date?: Date | string | null;
  clientName?: string;
  clientPhone?: string | null;
  workAddress?: string | null;
  projectTitle?: string | null;
  warrantyPeriod?: string | null;
  warrantyTerms?: string | null;
  paymentTerms?: string | null;
  additionalNotes?: string | null;
}

/**
 * Draws a complete Pergonia letterhead page for Warranties and Payment Conditions
 * onto an existing jsPDF instance (used both inside quote PDFs and standalone letters).
 */
export async function appendLetterheadTermsPage(
  pdf: jsPDF,
  opts: LetterheadTermsPageOptions,
  addNewPageFirst: boolean
) {
  if (addNewPageFirst) {
    pdf.addPage();
  }

  const W = pdf.internal.pageSize.getWidth();
  const H = pdf.internal.pageSize.getHeight();
  const M = 14;
  const logoData = await loadPergoniaLogoDataUrl();

  const dateObj = opts.date ? new Date(opts.date) : new Date();
  const dateStr = isNaN(dateObj.getTime()) ? format(new Date(), "dd/MM/yyyy") : format(dateObj, "dd/MM/yyyy");
  const badgeTitle = opts.badgeTitle || "GARANTÍAS Y CONDICIONES";
  const metaLines: string[] = [`Fecha: ${dateStr}`];
  if (opts.folioLabel) metaLines.unshift(opts.folioLabel);
  if (opts.warrantyPeriod) metaLines.push(`Vigencia garantía: ${opts.warrantyPeriod}`);

  drawLetterheadHeader(pdf, logoData, badgeTitle, metaLines);

  let y = 45;

  // Document title
  if (opts.title) {
    pdf.setTextColor(...OLIVE);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(13);
    const titleLines = pdf.splitTextToSize(opts.title.toUpperCase(), W - 2 * M);
    pdf.text(titleLines, W / 2, y, { align: "center" });
    y += 6 * titleLines.length;
    pdf.setDrawColor(...GOLD);
    pdf.setLineWidth(0.6);
    pdf.line(M + 35, y, W - M - 35, y);
    y += 7;
  }

  // Client & Work summary box
  const infoLines: string[] = [];
  if (opts.clientName) infoLines.push(`Cliente: ${opts.clientName}`);
  if (opts.clientPhone) infoLines.push(`Teléfono: ${opts.clientPhone}`);
  if (opts.projectTitle) infoLines.push(`Proyecto / Obra: ${opts.projectTitle}`);
  if (opts.workAddress) infoLines.push(`Dirección de obra: ${opts.workAddress}`);

  if (infoLines.length > 0) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    const wrappedInfo: string[] = infoLines.flatMap(line => pdf.splitTextToSize(line, W - 2 * M - 8));
    const boxH = 9 + wrappedInfo.length * 5;
    pdf.setFillColor(...CREAM);
    pdf.roundedRect(M, y, W - 2 * M, boxH, 1.2, 1.2, "F");
    pdf.setDrawColor(...GOLD);
    pdf.setLineWidth(0.35);
    pdf.roundedRect(M, y, W - 2 * M, boxH, 1.2, 1.2, "S");

    pdf.setTextColor(...DARK);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    let iy = y + 6.5;
    wrappedInfo.forEach((line) => {
      pdf.text(line, M + 4, iy);
      iy += 5;
    });
    y += boxH + 7;
  }

  if (opts.warrantyTerms && opts.warrantyTerms.trim()) {
    y = renderMultilineSection(
      pdf,
      "GARANTÍAS",
      opts.warrantyTerms,
      y,
      logoData,
      badgeTitle,
      metaLines
    );
  }

  if (opts.paymentTerms && opts.paymentTerms.trim()) {
    y = renderMultilineSection(
      pdf,
      "CONDICIONES DE PAGO",
      opts.paymentTerms,
      y,
      logoData,
      badgeTitle,
      metaLines
    );
  }

  if (opts.additionalNotes && opts.additionalNotes.trim()) {
    y = renderMultilineSection(
      pdf,
      "OBSERVACIONES ADICIONALES",
      opts.additionalNotes,
      y,
      logoData,
      badgeTitle,
      metaLines
    );
  }

  // Signature block
  const sigBlockH = 30;
  if (y + sigBlockH + 12 > H - 20) {
    drawLetterheadFooter(pdf);
    pdf.addPage();
    drawLetterheadHeader(pdf, logoData, badgeTitle, metaLines);
    y = 55;
  } else {
    y = Math.max(y + 12, H - 48);
  }

  const colW = (W - 2 * M - 18) / 2;
  pdf.setDrawColor(...GRAY);
  pdf.setLineWidth(0.35);
  pdf.line(M + 6, y, M + colW - 6, y);
  pdf.line(W - M - colW + 6, y, W - M - 6, y);

  pdf.setTextColor(...DARK);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(8.5);
  pdf.text("PERGONIA — ARQUITECTURA EXTERIOR", M + colW / 2, y + 5, { align: "center" });
  pdf.text("ACEPTACIÓN DEL CLIENTE", W - M - colW / 2, y + 5, { align: "center" });

  pdf.setTextColor(...GRAY);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.text("Nombre y firma autorizada", M + colW / 2, y + 10, { align: "center" });
  pdf.text(opts.clientName || "Nombre y firma", W - M - colW / 2, y + 10, { align: "center" });

  drawLetterheadFooter(pdf);
}

export async function buildStandaloneWarrantyPDF(opts: LetterheadTermsPageOptions): Promise<jsPDF> {
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  await appendLetterheadTermsPage(pdf, opts, false);
  return pdf;
}
