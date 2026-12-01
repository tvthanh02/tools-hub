export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

const INVALID_FILE_CHARS = /[\\/:*?"<>|]/;
const INVALID_SHEET_CHARS = /[\\/?*[\]:]/;

export function validateFileName(name: string): string | null {
  const n = name.trim();
  if (!n) return "Vui lòng nhập tên file.";
  if (n.length > 120) return "Tên file quá dài (tối đa 120 ký tự).";
  if (INVALID_FILE_CHARS.test(n)) return 'Tên file không được chứa các ký tự \\ / : * ? " < > |';
  return null;
}

export function validateSheetName(name: string): string | null {
  const n = name.trim();
  if (!n) return "Vui lòng nhập tên worksheet.";
  if (n.length > 31) return "Tên worksheet tối đa 31 ký tự.";
  if (INVALID_SHEET_CHARS.test(n)) return "Tên worksheet không được chứa các ký tự \\ / ? * [ ] :";
  if (n.startsWith("'") || n.endsWith("'")) return "Tên worksheet không được bắt đầu hoặc kết thúc bằng dấu nháy đơn.";
  return null;
}
