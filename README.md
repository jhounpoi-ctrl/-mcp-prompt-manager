# MCP Prompt Manager

Remote HTTPS MCP server sederhana dengan tool `rewrite_prompt` untuk menulis ulang prompt.

## Fitur

Tool `rewrite_prompt` menerima:
- `prompt`: teks prompt yang ingin diperbaiki.
- `style`: `professional`, `simple`, `creative`, `detailed`, atau `concise`.

Catatan: versi awal ini menggunakan aturan/template lokal, bukan layanan AI eksternal. Hasilnya berupa instruksi penulisan ulang yang dapat dipakai sebagai prompt untuk model AI.

## Menjalankan lokal

Persyaratan: Node.js 18 atau lebih baru.

```bash
npm install
npm start
```

Server berjalan pada `http://localhost:3000` (atau port dari variabel `PORT`).
- Health check: `GET /health`
- MCP endpoint: `POST /mcp`

## Deploy ke Render

1. Buat repository GitHub baru bernama `mcp-prompt-manager`.
2. Upload semua isi folder ini ke root repository. Pastikan `package.json`, `server.js`, dan `README.md` berada langsung di root, bukan di dalam folder tambahan.
3. Di Render pilih **New → Web Service**, lalu hubungkan repository tersebut.
4. Isi konfigurasi:
   - Name: `mcp-prompt-manager` (atau nama unik lain)
   - Language: `Node`
   - Branch: pilih branch yang benar-benar ada di GitHub (umumnya `main` atau `master`; jangan menebak)
   - Root Directory: kosongkan
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Instance Type: Free boleh dipakai untuk uji coba jika tersedia.
5. Deploy dan tunggu status menjadi **Live**.
6. Uji `https://NAMA-SERVICE.onrender.com/health`. Respons yang diharapkan berisi `"status":"ok"`.
7. Gunakan `https://NAMA-SERVICE.onrender.com/mcp` sebagai URL MCP di Custom Connectors Muse AI jika Muse mendukung MCP Streamable HTTP.

## Penting

- URL `/mcp` harus menggunakan HTTPS setelah deploy.
- Jangan masukkan token, password, atau rahasia ke repository publik.
- Jika Render menampilkan error saat build atau start, periksa log sebelum mengubah perintah.
- Pastikan branch yang dipilih di Render sama dengan branch repository GitHub.
