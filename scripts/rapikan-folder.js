// Jalankan dari folder utama proyek:  node scripts/rapikan-folder.js
const fs = require("fs");
const path = require("path");
const root = process.cwd();
if (!fs.existsSync(path.join(root, "app", "_layout.tsx"))) {
  console.error("Jalankan dari folder utama proyek (yang berisi app/ dan package.json).");
  process.exit(1);
}

const GROUPS = {
  "app/(pesanan)": "daftar-pesanan bukti-pesanan/[id] serah-terima/[id] selesaikan-pesanan riwayat-pesanan order/[id]",
  "app/(dompet)": "transfer transfer-berhasil konfirmasi-transfer pin-transfer isi-saldo isi-saldo-berhasil konfirmasi-isi-saldo",
  "app/(pendapatan)": "rincian-pendapatan/[id]",
  "app/(profil)": "edit-profil edit-kendaraan perbarui-sim perbarui-tahun-kendaraan poin-pelanggaran",
  "app/(info)": "tentang-kami kebijakan-privasi lapor-bug syarat-ketentuan",
  "components/common": "AnimatedCheck ConfettiBurst PopInView SimpleHeader ThemedAlertModal AppHeader TopTabs ScreenPlaceholder CopyChip GpsPill StatusSwitch LegalDocument",
  "components/pesanan": "ActiveOrderView IncomingOrderCard IncomingOrderModal OrderRouteSection OrdersEmptyState StartShiftBar ItemChecklist NavigateButton OrderCard StatusStepper",
  "components/dompet": "AmountCard BankMark TopUpAmountCard TopUpSheet TransferConfirmSheet WalletBalanceCard WalletTransactionList",
  "components/pendapatan": "IncomeDetailSummaryCard IncomeHistory IncomeSummaryCard",
  "components/profil": "LogoutButton ProfileHeaderCard ProfileInfoList ProfileStatsRow VehicleInfoCard",
};

const abs = (p) => path.join(root, p);
const moves = new Map(); // path lama -> path baru
const screens = new Map(); // nama layar lama -> baru
for (const [folder, names] of Object.entries(GROUPS)) {
  const [base, sub] = folder.split("/");
  for (const name of names.split(" ")) {
    const from = abs(`${base}/${name}.tsx`);
    if (!fs.existsSync(from)) continue;
    const to = abs(`${folder}/${name}.tsx`);
    if (fs.existsSync(to)) {
      console.error(`Batal: ${folder}/${name}.tsx sudah ada. Belum ada file yang diubah.`);
      process.exit(1);
    }
    moves.set(from, to);
    if (base === "app") screens.set(name, `${sub}/${name}`);
  }
}

const walk = (dir) =>
  !fs.existsSync(dir) ? [] : fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : /\.(tsx?|jsx?)$/.test(e.name) ? [full] : [];
  });

const files = ["app", "components", "constants", "hooks", "services", "store", "utils", "types"].flatMap((d) => walk(abs(d)));

// Cari file tujuan sebuah import relatif (dilihat dari lokasi lama)
const resolve = (target) =>
  ["", ".tsx", ".ts", ".js", "/index.tsx", "/index.ts"].map((x) => target + x)
    .find((p) => fs.existsSync(p) && fs.statSync(p).isFile());

// Hitung semua isi baru dulu, baru tulis
const outputs = files.map((file) => {
  const dest = moves.get(file) || file;
  const before = fs.readFileSync(file, "utf8");
  let after = before.replace(/(from\s+|require\(\s*|import\(\s*|^import\s+)(["'])(\.{1,2}\/[^"']+)\2/gm, (match, lead, quote, spec) => {
    const found = resolve(path.resolve(path.dirname(file), spec));
    if (!found) return match;
    const moved = moves.get(found) || found;
    if (dest === file && moved === found) return match;
    let next = path.relative(path.dirname(dest), moved).split(path.sep).join("/");
    if (/\.(tsx?|jsx?)$/.test(next) && !/\.(tsx?|jsx?)$/.test(spec)) next = next.replace(/\.(tsx?|jsx?)$/, "");
    if (!next.startsWith(".")) next = "./" + next;
    return lead + quote + next + quote;
  });
  if (file === abs("app/_layout.tsx")) {
    for (const [oldName, newName] of screens) after = after.split(`name="${oldName}"`).join(`name="${newName}"`);
  }
  return { file, dest, before, after };
});

for (const { file, dest, before, after } of outputs) {
  if (dest === file && before === after) continue;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, after);
  if (dest !== file) fs.unlinkSync(file);
}

// Hapus folder lama yang sudah kosong
for (const dir of ["app/bukti-pesanan", "app/serah-terima", "app/order", "app/rincian-pendapatan"]) {
  if (fs.existsSync(abs(dir)) && fs.readdirSync(abs(dir)).length === 0) fs.rmdirSync(abs(dir));
}
console.log(`Selesai: ${moves.size} file dipindahkan.`);
