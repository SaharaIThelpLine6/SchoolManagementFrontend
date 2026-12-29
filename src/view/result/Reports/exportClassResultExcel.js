// মূল ক্লাস ভিত্তিক ফলাফল → Excel (.xlsx)
// এক শিটে সব সাব ক্লাস পরপর। প্রতিটি সাব ক্লাসের নিজের বিষয় ও হেডিং থাকে,
// কারণ সাব ক্লাসভেদে বিষয় আলাদা হতে পারে।
export async function exportClassResultExcel(sections, className) {
  if (!sections.length) throw new Error('No result to export');

  const XLSX = await import('xlsx');
  const width = Math.max(...sections.map((s) => s.header.length), 1);
  const aoa = [];
  const merges = [];
  const line = (text) => {
    if (!text) return;
    aoa.push([text]);
    if (width > 1) {
      merges.push({ s: { r: aoa.length - 1, c: 0 }, e: { r: aoa.length - 1, c: width - 1 } });
    }
  };

  const [first] = sections;
  line(first.institutionName);
  line(first.institutionAddress);
  line(first.title);

  for (const section of sections) {
    aoa.push([]);
    line(section.heading);
    line(section.stats);
    aoa.push(section.header, ...section.rows);
  }

  const sheet = XLSX.utils.aoa_to_sheet(aoa);
  sheet['!merges'] = merges;
  sheet['!cols'] = Array.from({ length: width }, (_, i) => ({
    wch: Math.max(...sections.map((s) => s.widths[i] ?? 8)),
  }));

  const book = XLSX.utils.book_new();
  if (first.rtl) book.Workbook = { Views: [{ RTL: true }] };
  XLSX.utils.book_append_sheet(book, sheet, 'Result');

  // ফাইলের নামে চলে না এমন অক্ষর বাদ
  const safeName = String(className || 'Class').replace(/[\\/:*?"<>|]/g, '-').trim();
  XLSX.writeFile(book, `Result - ${safeName}.xlsx`);
}
