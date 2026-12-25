// Export helper functions for CompareBuy
// export function downloadBlob(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function toCsv(rows, columns) {
  const escape = (value) => {
    const str = value == null ? '' : String(value);
    if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
    return str;
  };
  const header = columns.map((c) => escape(c.label)).join(',');
  const body = rows.map((row) => columns.map((c) => escape(c.value(row))).join(',')).join('\n');
  return `${header}\n${body}`;
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function formatIcsDate(date) {
  return `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}`;
}

function pdfText(value) {
  return String(value ?? '')
    .replace(/[^\x20-\x7E]/g, '?')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapPdfText(value, maxChars = 96) {
  const text = String(value ?? '');
  if (text.length <= maxChars) return [text];
  const words = text.split(/\s+/);
  const lines = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (`${current} ${word}`.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function buildPdfDocument(title, lines) {
  const bodyLines = lines.flatMap((line) => wrapPdfText(line));
  const linesPerPage = 56;
  const pages = [];
  for (let i = 0; i < bodyLines.length; i += linesPerPage) {
    pages.push(bodyLines.slice(i, i + linesPerPage));
  }
  if (pages.length === 0) pages.push([]);

  const pageCount = pages.length;
  const firstContentId = 5 + pageCount;
  let pdf = '%PDF-1.4\n';
  const offsets = [0];

  function addObject(body) {
    offsets.push(pdf.length);
    pdf += `${offsets.length - 1} 0 obj\n${body}\nendobj\n`;
  }

  const kids = Array.from({ length: pageCount }, (_, i) => `${5 + i} 0 R`).join(' ');

  addObject('<< /Type /Catalog /Pages 2 0 R >>');
  addObject(`<< /Type /Pages /Kids [${kids}] /Count ${pageCount} >>`);
  addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');

  pages.forEach((pageLines, index) => {
    addObject(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${firstContentId + index} 0 R >>`);
  });

  pages.forEach((pageLines, index) => {
    const stream = [
      'BT',
      '/F2 15 Tf',
      '50 758 Td',
      `(${pdfText(title)}) Tj`,
      'ET',
      'BT',
      '/F1 9 Tf',
      '50 734 Td',
      '13 TL',
      ...pageLines.map((line) => `(${pdfText(line)}) Tj T*`),
      'ET',
      'BT',
      '/F1 8 Tf',
      '50 34 Td',
      `(${pdfText(`CompareBuy report - Page ${index + 1} of ${pageCount}`)}) Tj`,
      'ET',
    ].join('\n');
    addObject(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  });

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return pdf;
}

export function downloadPdfReport(filename, title, lines) {
  downloadBlob(filename, buildPdfDocument(title, lines), 'application/pdf');
}

export function buildReportLines(title, columns, rows, notes = []) {
  const lines = [
    title,
    `Generated: ${new Date().toLocaleString('en-US')}`,
    `Rows: ${rows.length}`,
    '',
    'COLUMNS: ' + columns.map((column) => column.label).join(' | '),
    '',
  ];

  rows.forEach((row, index) => {
    lines.push(`RECORD ${index + 1}`);
    columns.forEach((column) => {
      lines.push(`${column.label}: ${column.value(row)}`);
    });
    lines.push('');
  });

  if (notes.length > 0) {
    lines.push('NOTES');
    notes.forEach((note) => lines.push(`- ${note}`));
  }

  return lines;
}

export function buildReminderIcs(records, leadDays = 0) {

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CompareBuy//Legal Awareness//EN',
    'CALSCALE:GREGORIAN',
  ];
  const stamp = formatIcsDate(new Date());
  let count = 0;

  records.forEach((rec) => {
    const name = (rec.productName || 'Purchase').replace(/[,\n;]/g, ' ');
    const addEvent = (idSuffix, title, dateStr, description) => {
      if (!dateStr) return;
      const d = new Date(`${dateStr}T00:00:00`);
      if (Number.isNaN(d.getTime())) return;
      const dt = formatIcsDate(d);
      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${rec.id}-${idSuffix}@comparebuy`);
      lines.push(`DTSTAMP:${stamp}T000000Z`);
      lines.push(`DTSTART;VALUE=DATE:${dt}`);
      lines.push(`DTEND;VALUE=DATE:${dt}`);
      lines.push(`SUMMARY:${title}`);
      lines.push(`DESCRIPTION:${description.replace(/[,\n;]/g, ' ')}`);
      if (Number(leadDays) > 0) {
        lines.push('BEGIN:VALARM');
        lines.push(`TRIGGER:-P${Number(leadDays)}D`);
        lines.push('ACTION:DISPLAY');
        lines.push(`DESCRIPTION:${title.replace(/[,\n;]/g, ' ')}`);
        lines.push('END:VALARM');
      }
      lines.push('END:VEVENT');

      count += 1;
    };

    if (rec.purchaseDate && Number(rec.warrantyMonths) > 0) {
      const d = new Date(`${rec.purchaseDate}T00:00:00`);
      d.setMonth(d.getMonth() + Number(rec.warrantyMonths));
      addEvent('warranty', `Warranty expires: ${name}`, d.toISOString().slice(0, 10), `Warranty expiry for ${name} (${rec.shopName || rec.seller || ''}).`);
    }
    if (rec.purchaseDate && Number(rec.returnDays) > 0) {
      const d = new Date(`${rec.purchaseDate}T00:00:00`);
      d.setDate(d.getDate() + Number(rec.returnDays));
      addEvent('return', `Return window ends: ${name}`, d.toISOString().slice(0, 10), `Return window ends for ${name}.`);
    }
  });

  lines.push('END:VCALENDAR');
  return { ics: lines.join('\r\n'), count };
}
