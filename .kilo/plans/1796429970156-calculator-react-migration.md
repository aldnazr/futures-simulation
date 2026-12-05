# Plan: Migrasi Kalkulator Likuidasi BTC ke /calculator (React + Design System)

## Goal

Bangun `/calculator` sebagai halaman React modular yang mem-port fitur yang terlihat di `app/calculator/Kalkulator Likuidasi BTC.html`, perbaiki bug tabel likuidasi yang tidak tampil, dan ganti desain hangat bawaan HTML dengan token design system proyek. Hapus file HTML sumber setelah migrasi bekerja.

## Current state (evidence)

- Next.js 16.5.0, React 19.3.1, Tailwind v4, motion 14, zustand 5. `packageManager: bun`. `node_modules` belum terpasang di worktree ini.
- Design system ada di `app/globals.css`: token monokrom netral (`--app-canvas`, `--app-surface`, `--app-ink`, `--app-success`, `--app-error`, `--app-warning`, `--app-link`), mode terang/gelap lewat `:root[data-theme="dark"]`, utility `page-container`, `rounded-card`, `rounded-panel`, `shadow-level-*`, `text-display`, `text-title`, `font-mono`.
- Primitif yang bisa dipakai ulang: `components/simulator/ui.tsx` (`Section`, `Label`, `Button`, `SegmentedControl`, `Status`, `Metric`, `LedgerRow`, `TickerValue`, `PriceTape`, `AnimatedPanel`).
- Theme + motion: `components/simulator/theme/{ThemeProvider,ThemeToggle,ThemeScript,useTheme}` dan `components/simulator/motion/{MotionProvider,motion-tokens,features}`. `ThemeScript` sudah dipasang di head `app/layout.tsx`.
- Kalkulasi/format yang bisa dipakai ulang: `lib/sim/engine.ts` `calc()`, `lib/sim/constants.ts` `MMR=0.005` dan `LEVERAGES`, `lib/sim/format.ts` (`fmtUSD`, `fmtSign`, `fmtPct`, `fmtPlainPct`, `fmtQty`), `lib/sim/types.ts` (`Direction`, `Tone`).
- `/calculator` sekarang hanya berisi file HTML statis. Belum ada route React dan belum ada tautan navigasi ke halaman ini.

## Root cause bug "table likuidasi tidak tampil"

Di script HTML, fungsi `render()`:
- Baris 1307 memanggil `$('dirLabel').textContent = ...`, padahal tidak ada elemen ber-id `dirLabel` di markup. `$('dirLabel')` bernilai `null`, sehingga `TypeError` dilempar dan `render()` berhenti sebelum blok statistik dan `$('levTable').innerHTML = html` (baris 1359). Akibatnya tabel tetap kosong dan canvas tidak pernah digambar.
- `syncFromInputs()` juga membaca `$('mmrSelect').value` (baris 1386) dan `$('exitInput')` (baris 1383), keduanya tidak ada di markup terlihat. Setiap event input/change melempar error sebelum `render()` selesai.
- CSS/JS juga memuat cabang mati untuk simulator PnL exit (`exitInput`, `pnlBig`, `pnlGrid`, `scenarios`) dan `dirLabel`; tidak ada di body.

Perbaikan: di React, semua output diturunkan dari state dan tabel dirender deklaratif dari `LEVERAGES`; hapus seluruh referensi DOM mati.

## Decisions

1. Port penuh fitur yang terlihat: toggle arah, harga entry, margin dengan switch USD/IDR + kurs, slider/preset leverage, harga pasar sekarang, hero likuidasi + 6 statistik, price map, status box, dan tabel perbandingan leverage.
2. Hapus `app/calculator/Kalkulator Likuidasi BTC.html` setelah halaman React terverifikasi (dikonfirmasi user).
3. Pakai ulang design system dan primitif yang ada; jangan buat palet atau font kedua. Hapus Google Fonts Archivo/JetBrains Mono, palet oranye hangat, pill kicker, dan drawing canvas dari HTML.
4. Ganti canvas price map dengan komponen SVG bertema (responsif, warna token), tanpa hex hardcoded dan tanpa kode DPR canvas.
5. Kalkulator tetap mandiri dengan hook state sendiri. Jangan pakai store simulator live; halaman ini memakai input entry dan mark manual.
6. Pakai ulang `calc()` dari `lib/sim/engine.ts` serta `MMR`/`LEVERAGES` dari constants agar matematika sama dengan simulator (margin terisolasi, MMR 0,5%).
7. Samakan default dengan simulator: entry dan mark `INITIAL_PRICE` 95200, margin `DEFAULT_MARGIN` 100, leverage `DEFAULT_LEVERAGE` 10. Preset hanyalah input bantu, bukan statistik.
8. Copy dalam Bahasa Indonesia, tanpa em dash. `lang="id"` sudah dari root layout.
9. Dial desain: ENERGY 1 / RHYTHM 2 / MOTION 1. Halaman utilitas tenang, satu pemecahan ke tabel, transisi state halus (`m` + token) saja.

## Files

Create:
- `app/calculator/page.tsx` (server): `export const metadata` judul/deskripsi, render `<CalculatorPage />`.
- `components/calculator/CalculatorPage.tsx` (client): bungkus `ThemeProvider` + `MotionProvider`, `page-container`, header, grid dua kolom input/hasil, section tabel.
- `components/calculator/CalculatorHeader.tsx`: baris meta mono + `ThemeToggle`, h1, lead. Tanpa pill kicker.
- `components/calculator/CalculatorControls.tsx`: `SegmentedControl` arah (long/short), input entry + preset, input margin + switch mata uang + kotak kurs, slider + preset leverage, input harga mark. Semua label lewat `Label`/sr-only.
- `components/calculator/CalculatorResults.tsx`: hero likuidasi, badge risiko (`Status`), grid statistik (`Metric`/`LedgerRow`), `PriceMap`, status box.
- `components/calculator/LiquidationTable.tsx`: `<table>` desktop + daftar kartu mobile, baris dari `LEVERAGES`, `aria-current` pada baris terpilih. Ini target perbaikan bug.
- `components/calculator/PriceMap.tsx`: SVG responsif dengan garis entry/liq/mark dan zona untung/rugi memakai token `stroke-*`/`fill-*`.
- `lib/calculator/useLiquidationCalculator.ts`: state `useState` + actions + hasil turunan.
- `lib/calculator/model.ts`: tipe, konversi mata uang, ambang risiko, formatter IDR, pembuat baris tabel.

Delete:
- `app/calculator/Kalkulator Likuidasi BTC.html`.

Reuse (jangan ubah kecuali perlu):
- `@/components/simulator/ui`, `@/components/simulator/theme/*`, `@/components/simulator/motion/*`.
- `@/lib/sim/engine` `calc`, `@/lib/sim/constants` `MMR`/`LEVERAGES`, `@/lib/sim/format`, `@/lib/sim/types`.

## Data model

```ts
type MarginCurrency = "USD" | "IDR";

type CalculatorState = {
  dir: Direction;          // "long" | "short"
  entry: number;           // USD
  margin: number;          // dalam mata uang terpilih
  currency: MarginCurrency;
  rate: number;            // IDR per USD
  leverage: number;        // 1..125
  mark: number;            // USD
};
```

- `marginUSD = currency === "IDR" ? margin / rate : margin`. Guard `rate > 0`, `entry > 0`, `marginUSD > 0`.
- `result = calc(entry, marginUSD, leverage, mark, dir)`.
- Jarak = `Math.abs(result.liqDist)`; jarak USD = `Math.abs(entry - result.liq)`.
- Risiko: `safe` jika distPct >= 15, `warn` jika >= 5, `danger` selain itu. Status box memakai sisa jarak mark ke liq plus `liquidated`.
- Baris tabel `maxMovePct = Math.abs(1 / lev - MMR) * 100`.

## Design mapping (mengganti desain HTML)

- Page: `bg-canvas text-ink`, `page-container py-6 pb-14`.
- Header: meta mono `kalkulator/liq`; h1 `text-display`; lead `text-ink-3`; `ThemeToggle`.
- Kartu input: `rounded-panel border border-hairline bg-surface shadow-level-3 p-5`.
- Arah: `SegmentedControl` dengan tone `positive`/`negative`.
- Input: `font-mono tabular-nums text-ink`, min height 44px, focus-visible dari globals.
- Tombol mata uang: segmented kecil, `aria-pressed`, min-h-11.
- Preset leverage: `Button variant="secondary"`, aktif `primary`.
- Hero: `rounded-card border p-5`; tone `border-success/45 bg-success/8`, `border-warning/45 bg-warning-soft`, `border-error/45 bg-error/8`; harga liq `font-mono text-4xl sm:text-[42px]`.
- Statistik: grid `Metric` `sm:grid-cols-3`, tone positive/negative.
- Price map: `stroke-link` entry, `stroke-error` liq, `stroke-ink-3` dashed mark, `fill-success/10` untung, `fill-error/10` rugi; label `text-[11px] text-ink-3`.
- Tabel: `rounded-card border border-hairline`, thead `bg-surface-2 text-ink-3`, baris terpilih `bg-link/8`, kartu mobile `md:hidden`.
- Catatan kaki: `text-[12.5px] text-ink-3`, sebut MMR 0,5% dan variasi antar bursa.

## States, edge cases, accessibility

- Invalid/kosong: jika entry atau margin <= 0 atau rate <= 0, tampilkan `—` dan hint singkat; jangan panggil `calc` dengan entry 0 (menghindari NaN). Tidak ada async, jadi loading/error N/A; dokumentasikan di laporan akhir.
- Liq long di-clamp ke 0; liq short di atas entry. Price map jaga `hi === lo` dan clamp minimum 0.
- Semua kontrol native button/input dengan label; arah pakai `aria-pressed`; tabel punya `<caption class="sr-only">` dan `scope`; SVG `role="img"` + `aria-label` (atau dekoratif dengan ringkasan teks).
- Keyboard: Tab/Shift+Tab, Enter/Space, focus terlihat dari globals. Target sentuh >= 44px.
- Terang/gelap diverifikasi di kedua mode; tanpa warna hardcoded.
- Mobile: tanpa overflow horizontal; tabel jadi kartu di `md`; input menumpuk di layar kecil.

## Implementation order

1. Pasang dependensi bila perlu: `bun install`. Jika `node_modules/next/dist/docs/` tersedia, baca panduan App Router page/metadata dulu sesuai AGENTS.md.
2. Buat `lib/calculator/model.ts` dan `useLiquidationCalculator.ts`.
3. Buat `PriceMap`, `LiquidationTable`, `CalculatorControls`, `CalculatorResults`, `CalculatorHeader`.
4. Buat `CalculatorPage`, lalu `app/calculator/page.tsx`.
5. Build, jalankan, verifikasi tabel tampil; klik semua kontrol.
6. Hapus file HTML.
7. Jalankan lint/build dan antislop Delivery Gate.

## Validation

- `bun run lint` dan `bun run build` lolos.
- `bun run dev`, buka `/calculator`:
  - tabel menampilkan semua baris leverage (bug fixed), baris terpilih tersorot.
  - mengubah entry, margin, mata uang, kurs, leverage, mark memperbarui hero, statistik, tabel, status, price map.
  - toggle long/short memperbarui arah, harga liq, zona.
  - tanpa error console; tidak ada kontrol mati.
  - mobile 360/390/768 tanpa overflow.
  - mode terang dan gelap terbaca, kontras AA.
  - lolos navigasi keyboard.
- Laporkan antislop Delivery Gate PASS/FAIL dengan bukti per item.

## Out of scope

- Tidak menambah tautan navigasi di halaman home kecuali diminta.
- Tidak ada feed harga live; harga mark tetap input manual.
- Tidak ada simulator PnL exit (tidak ada di markup HTML terlihat).
- Tidak merefaktor `components/simulator` menjadi paket `components/ui` bersama.

## Risks

- `calc()` membagi dengan `entry`; guard sebelum memanggil.
- `LazyMotion strict` mewajibkan komponen `m.*`, bukan `motion.*`.
- `ThemeProvider` harus membungkus setiap konsumen `useTheme` (`ThemeToggle`).
- `node_modules` belum ada; validasi butuh install.
