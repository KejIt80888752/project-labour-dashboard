export const money = (n) => '₹ ' + Number(n || 0).toLocaleString('en-IN')

export const splitList = (s) =>
  String(s || '').split(',').map((x) => x.trim()).filter(Boolean)

export const uniq = (a) => a.filter((x, i) => a.indexOf(x) === i)

export const statusKey = (s) => String(s || '').toLowerCase().replace(/\s+/g, '-')

// CSV that Excel opens directly (BOM + CRLF)
export function downloadCsv(filename, headers, rows) {
  const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'
  const text = '﻿' + [headers, ...rows].map((r) => r.map(q).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const todayISO = () => new Date().toISOString().slice(0, 10)
