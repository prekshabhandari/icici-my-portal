import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const ORANGE: [number, number, number] = [243, 121, 32];
const DARK: [number, number, number] = [30, 22, 18];
const MUTED: [number, number, number] = [120, 110, 105];
const GREEN: [number, number, number] = [34, 160, 110];
const RED: [number, number, number] = [220, 70, 60];

export function exportWealthReport(customer = "Preksha Bhandari") {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();

  // ---- Header band
  doc.setFillColor(...DARK);
  doc.rect(0, 0, W, 110, "F");
  doc.setFillColor(...ORANGE);
  doc.rect(0, 110, W, 4, "F");

  // Logo mark
  doc.setFillColor(...ORANGE);
  doc.roundedRect(36, 28, 44, 44, 8, 8, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("iD", 58, 58, { align: "center" });

  doc.setFontSize(16);
  doc.text("ICICI Direct", 96, 50);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(243, 121, 32);
  doc.text("WEALTH FITNESS REPORT", 96, 66);

  const now = new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  doc.setTextColor(200, 200, 200);
  doc.setFontSize(9);
  doc.text(`Generated: ${now}`, W - 36, 50, { align: "right" });
  doc.text(`Confidential · For ${customer}`, W - 36, 64, { align: "right" });

  // ---- Customer block
  let y = 140;
  doc.setTextColor(...DARK);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text(customer, 36, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...MUTED);
  doc.text("Premium Investor · KYC Verified · Risk Profile: Moderate", 36, y + 16);

  // ---- KPI grid
  y += 44;
  const kpis = [
    { label: "Net Worth", value: "Rs 24,86,750", delta: "+14.2% YTD" },
    { label: "Today's Gain", value: "+Rs 8,420", delta: "+0.34%" },
    { label: "Portfolio Return", value: "16.8%", delta: "XIRR 1Y" },
    { label: "Monthly SIP", value: "Rs 35,000", delta: "18 mo streak" },
    { label: "Goal Completion", value: "64%", delta: "Ahead of plan" },
    { label: "Wealth Score", value: "82 / 100", delta: "Top 18%" },
  ];
  const cardW = (W - 72 - 10) / 3;
  const cardH = 64;
  kpis.forEach((k, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 36 + col * (cardW + 5);
    const cy = y + row * (cardH + 5);
    doc.setFillColor(250, 247, 244);
    doc.setDrawColor(235, 225, 215);
    doc.roundedRect(x, cy, cardW, cardH, 6, 6, "FD");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(k.label.toUpperCase(), x + 10, cy + 16);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.setTextColor(...DARK);
    doc.text(k.value, x + 10, cy + 36);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...ORANGE);
    doc.text(k.delta, x + 10, cy + 52);
  });

  // ---- Asset allocation (text + bars)
  y += cardH * 2 + 30;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...DARK);
  doc.text("Asset Allocation", 36, y);
  y += 14;

  const alloc = [
    { name: "Stocks", value: 38 },
    { name: "Mutual Funds", value: 27 },
    { name: "ETFs", value: 12 },
    { name: "Bonds & FD", value: 11 },
    { name: "NPS", value: 7 },
    { name: "Gold / Commodities", value: 5 },
  ];
  const barMax = W - 72 - 200;
  alloc.forEach((a) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(...DARK);
    doc.text(a.name, 36, y + 9);
    doc.setFillColor(240, 235, 230);
    doc.roundedRect(170, y, barMax, 10, 3, 3, "F");
    doc.setFillColor(...ORANGE);
    doc.roundedRect(170, y, (barMax * a.value) / 100, 10, 3, 3, "F");
    doc.setTextColor(...MUTED);
    doc.text(`${a.value}%`, W - 40, y + 9, { align: "right" });
    y += 18;
  });

  // ---- Holdings table
  y += 10;
  autoTable(doc, {
    startY: y,
    head: [["Instrument", "Class", "Qty", "Value (Rs)", "P/L %"]],
    body: [
      ["HDFC Bank", "Stock", "120", "1,98,400", "+12.4%"],
      ["ICICI Pru Bluechip", "MF", "1,850", "1,42,600", "+18.7%"],
      ["Reliance Industries", "Stock", "60", "1,56,900", "-3.2%"],
      ["Nippon ETF Nifty BeES", "ETF", "420", "98,750", "+9.1%"],
      ["SGB 2024-IX", "Gold", "25", "1,74,000", "+22.6%"],
      ["NPS Tier 1 - LC50", "NPS", "1", "2,15,300", "+11.8%"],
    ],
    styles: { font: "helvetica", fontSize: 9, cellPadding: 6 },
    headStyles: { fillColor: DARK, textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [250, 247, 244] },
    columnStyles: {
      2: { halign: "right" }, 3: { halign: "right" }, 4: { halign: "right", fontStyle: "bold" },
    },
    didParseCell: (data) => {
      if (data.section === "body" && data.column.index === 4) {
        const v = String(data.cell.raw);
        data.cell.styles.textColor = v.startsWith("-") ? RED : GREEN;
      }
    },
    margin: { left: 36, right: 36 },
  });

  // ---- Goals section
  let gy = (doc as any).lastAutoTable.finalY + 24;
  if (gy > H - 200) { doc.addPage(); gy = 60; }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...DARK);
  doc.text("Goal Progress", 36, gy);
  gy += 14;

  const goals = [
    { name: "Retirement Corpus", pct: 19, target: "Rs 2.5 Cr by 2048" },
    { name: "Buy Dream Home", pct: 35, target: "Rs 1.2 Cr by 2032" },
    { name: "Children's Education", pct: 24, target: "Rs 60 L by 2034" },
  ];
  goals.forEach((g) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...DARK);
    doc.text(g.name, 36, gy + 9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...MUTED);
    doc.text(g.target, 36, gy + 22);
    doc.setFillColor(240, 235, 230);
    doc.roundedRect(280, gy + 4, W - 280 - 80, 10, 3, 3, "F");
    doc.setFillColor(...ORANGE);
    doc.roundedRect(280, gy + 4, ((W - 280 - 80) * g.pct) / 100, 10, 3, 3, "F");
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...DARK);
    doc.text(`${g.pct}%`, W - 40, gy + 12, { align: "right" });
    gy += 32;
  });

  // ---- AI insights
  gy += 8;
  if (gy > H - 160) { doc.addPage(); gy = 60; }
  doc.setFillColor(255, 247, 240);
  doc.setDrawColor(...ORANGE);
  doc.roundedRect(36, gy, W - 72, 110, 8, 8, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...ORANGE);
  doc.text("AI WEALTH COACH — Top Recommendations", 50, gy + 22);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...DARK);
  const tips = [
    "1.  Increase your SIP by Rs 3,000/month to reach retirement goal 4 years earlier (by 2044).",
    "2.  Equity is 11% above target allocation. Move Rs 85,000 into short-duration debt to rebalance.",
    "3.  Banking sector exposure is 28% - consider trimming below 25% to reduce concentration risk.",
    "4.  Your surplus supports a new Rs 25 L Education goal by 2034 with a Rs 8,000/month SIP.",
  ];
  tips.forEach((t, i) => doc.text(t, 50, gy + 42 + i * 16, { maxWidth: W - 100 }));

  // ---- Footer on each page
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    doc.setDrawColor(235, 225, 215);
    doc.line(36, H - 36, W - 36, H - 36);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text("ICICI Direct  •  Wealth Fitness Dashboard  •  Confidential", 36, H - 22);
    doc.text(`Page ${p} of ${pages}`, W - 36, H - 22, { align: "right" });
  }

  doc.save(`ICICI-Direct-Wealth-Report-${customer.replace(/\s+/g, "-")}.pdf`);
}
