import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { format } from "date-fns";
import type { ReportDataItem } from "~/lib/server/report-queries";

export function exportToPdf(data: ReportDataItem[], start: string, end: string) {
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text("BioChest Report", 14, 22);
  doc.setFontSize(10);
  doc.text(`Periode: ${format(new Date(start), "dd/MM/yyyy")} - ${format(new Date(end), "dd/MM/yyyy")}`, 14, 30);
  doc.text(`Dicetak: ${format(new Date(), "dd/MM/yyyy HH:mm")}`, 14, 36);

  const tableRows = data.map((item) => [
    `#${item.sensorId}`,
    item.deviceLocation,
    `${item.avgTemp.toFixed(1)}°C`,
    item.avgPh.toFixed(2),
    `${item.avgGas.toFixed(1)} ppm`,
    `${item.alertCount}`,
    item.latestStatus,
  ]);

  autoTable(doc, {
    startY: 42,
    head: [["Unit", "Lokasi", "Suhu", "pH", "Amonia", "Alert", "Status"]],
    body: tableRows,
    headStyles: { fillColor: [0, 95, 152] },
    alternateRowStyles: { fillColor: [245, 247, 249] },
    margin: { top: 45 },
  });

  const fileName = `BioChest-Report-${format(new Date(), "yyyy-MM-dd")}.pdf`;
  doc.save(fileName);
}
