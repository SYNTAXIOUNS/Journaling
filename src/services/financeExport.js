import * as XLSX from 'xlsx';

const formatCurrency = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n || 0);
const formatDate = (iso) => iso ? new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';

// ── Export to Excel (.xlsx) ──────────────────────────────────────────────────
export const exportToExcel = (transactions, categories, totalIncome, totalExpense, balance) => {
  const wb = XLSX.utils.book_new();

  // Sheet 1: All Transactions
  const txRows = transactions.map(t => {
    const cat = categories.find(c => c.id === t.category);
    return {
      Tanggal: formatDate(t.date || t.createdAt),
      Tipe: t.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
      Kategori: cat?.label || 'Lainnya',
      Jumlah: t.amount || 0,
      'Jumlah (Rp)': formatCurrency(t.amount),
      'Metode Bayar': t.paymentMethod || '',
      Catatan: t.notes || '',
      Tags: (t.tags || []).join(', '),
      Berulang: t.isRecurring ? 'Ya' : 'Tidak',
    };
  });
  const ws1 = XLSX.utils.json_to_sheet(txRows);
  ws1['!cols'] = [{ wch: 12 }, { wch: 12 }, { wch: 18 }, { wch: 14 }, { wch: 18 }, { wch: 18 }, { wch: 30 }, { wch: 20 }, { wch: 10 }];
  XLSX.utils.book_append_sheet(wb, ws1, 'Transaksi');

  // Sheet 2: Summary
  const summaryRows = [
    { Label: 'Total Pemasukan', Jumlah: totalIncome, 'Jumlah (Rp)': formatCurrency(totalIncome) },
    { Label: 'Total Pengeluaran', Jumlah: totalExpense, 'Jumlah (Rp)': formatCurrency(totalExpense) },
    { Label: 'Saldo Bersih', Jumlah: balance, 'Jumlah (Rp)': formatCurrency(balance) },
  ];
  const ws2 = XLSX.utils.json_to_sheet(summaryRows);
  ws2['!cols'] = [{ wch: 20 }, { wch: 16 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, ws2, 'Ringkasan');

  const filename = `Keuangan_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(wb, filename);
  return filename;
};

// ── Export to CSV (lightweight alternative) ──────────────────────────────────
export const exportToCSV = (transactions, categories) => {
  const headers = ['Tanggal', 'Tipe', 'Kategori', 'Jumlah', 'Metode Bayar', 'Catatan', 'Tags'];
  const rows = transactions.map(t => {
    const cat = categories.find(c => c.id === t.category);
    return [
      formatDate(t.date || t.createdAt),
      t.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
      cat?.label || 'Lainnya',
      t.amount || 0,
      t.paymentMethod || '',
      `"${(t.notes || '').replace(/"/g, '""')}"`,
      `"${(t.tags || []).join(', ')}"`,
    ];
  });

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Keuangan_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

// ── Export to PDF (via browser print) ────────────────────────────────────────
export const exportToPDF = (transactions, categories, totalIncome, totalExpense, balance, userName = '') => {
  const date = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

  const rows = transactions.slice(0, 50).map(t => {
    const cat = categories.find(c => c.id === t.category);
    const color = t.type === 'income' ? '#10b981' : '#f43f5e';
    return `<tr>
      <td>${formatDate(t.date || t.createdAt)}</td>
      <td>${cat?.emoji || ''} ${cat?.label || 'Lainnya'}</td>
      <td>${t.notes || '-'}</td>
      <td>${t.paymentMethod || '-'}</td>
      <td style="text-align:right;font-weight:600;color:${color}">${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}</td>
    </tr>`;
  }).join('');

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Laporan Keuangan — Glowly Finance</title>
  <style>
    body { font-family: 'Segoe UI', sans-serif; padding: 40px; color: #1e293b; }
    h1 { font-size: 24px; font-weight: 800; color: #0f172a; margin: 0; }
    .sub { color: #64748b; font-size: 13px; margin: 4px 0 24px; }
    .cards { display: flex; gap: 16px; margin-bottom: 28px; }
    .card { flex: 1; padding: 16px; border-radius: 12px; border: 1px solid #e2e8f0; }
    .card label { display: block; font-size: 11px; font-weight: 600; text-transform: uppercase; color: #94a3b8; margin-bottom: 4px; }
    .card strong { font-size: 20px; font-weight: 800; }
    .income { color: #10b981; }
    .expense { color: #f43f5e; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th { background: #f8fafc; text-align: left; padding: 10px 12px; border-bottom: 2px solid #e2e8f0; font-size: 11px; text-transform: uppercase; color: #64748b; }
    td { padding: 10px 12px; border-bottom: 1px solid #f1f5f9; }
    tr:hover td { background: #f8fafc; }
    @media print { body { padding: 20px; } }
  </style>
</head>
<body>
  <h1>Laporan Keuangan</h1>
  <p class="sub">Dicetak: ${date}${userName ? ` · ${userName}` : ''} · Glowly Finance</p>
  <div class="cards">
    <div class="card"><label>Pemasukan</label><strong class="income">${formatCurrency(totalIncome)}</strong></div>
    <div class="card"><label>Pengeluaran</label><strong class="expense">${formatCurrency(totalExpense)}</strong></div>
    <div class="card"><label>Saldo Bersih</label><strong style="color:${balance >= 0 ? '#10b981' : '#f43f5e'}">${formatCurrency(balance)}</strong></div>
  </div>
  <table>
    <thead><tr><th>Tanggal</th><th>Kategori</th><th>Catatan</th><th>Metode</th><th style="text-align:right">Jumlah</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  ${transactions.length > 50 ? `<p style="color:#94a3b8;font-size:12px;margin-top:12px">Menampilkan 50 dari ${transactions.length} transaksi.</p>` : ''}
</body>
</html>`;

  const win = window.open('', '_blank', 'width=900,height=700');
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 500);
};
