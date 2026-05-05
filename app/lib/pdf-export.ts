import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { format } from "date-fns";
import type { ReportDataItem } from "./server/report-queries";

export function exportToPdf(data: ReportDataItem[], start: string, end: string) {
  const doc = new jsPDF();
  const dateRangeLabel = `${format(new Date(start), "d MMM yyyy")} - ${format(new Date(end), "d MMM yyyy")}`;

  // Header
  doc.setFontSize(18);
  doc.setTextColor(0, 95, 152); // #005f98
  doc.text("BioChest Monitoring Report", 14, 22);
  
  doc.setFontSize(11);
  doc.setTextColor(100);
  doc.text(`Generated on: ${format(new Date(), "PPpp")}`, 14, 30);
  doc.text(`Period: ${dateRangeLabel}`, 14, 36);

  // Table
  const tableRows = data.map(item => [
    `#${item.sensorId}`,
    getLocation(item.sensorId),
    "98.5%", // Uptime placeholder
    item.alertCount.toString(),
    `${item.avgTemp.toFixed(1)}°C`,
    item.avgPh.toFixed(2),
    `${item.avgGas.toFixed(0)} ppm`,
    item.latestStatus
  ]);

  autoTable(doc, {
    startY: 45,
    head: [['Unit', 'Lokasi', 'Uptime', 'Alert', 'Avg Suhu', 'Avg pH', 'Avg Amonia', 'Status']],
    body: tableRows,
    headStyles: { fillColor: [0, 95, 152] }, // #005f98
    alternateRowStyles: { fillColor: [245, 247, 249] },
    margin: { top: 45 },
  });

  const fileName = `BioChest-Report-${format(new Date(), "yyyy-MM-dd")}.pdf`;
  doc.save(fileName);
}

function getLocation(sensorId: string) {
  if (sensorId === "1042" || sensorId === "2043") return "Warehouse A";
  if (sensorId === "9001") return "Warehouse B";
  return "Unknown";
}
