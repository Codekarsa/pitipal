export type LandingLocale = "en" | "id";

// Headings are arrays of lines; the page renders a line break between them.
const en = {
  skipToContent: "Skip to content",
  homeLabel: "Pitipal home",
  mainNavLabel: "Main navigation",
  languageLabel: "Language",
  nav: {
    howItWorks: "How it works",
    features: "Features",
    faq: "FAQs",
    about: "About",
  },
  signIn: "Sign In",
  getStarted: "Get Started",
  getStartedFree: "Get started free",
  hero: {
    badge: "A little clarity for your everyday money",
    title: ["Know what’s left.", "Enjoy what’s next."],
    description:
      "Set budgets for your priorities. Record your spending, see what remains, and make room for what matters.",
    reassurance: "No credit card. No bank connection required.",
    previewLabel: "A look inside Pitipal · example data",
    previewAlt:
      "Pitipal dashboard example showing remaining budget, separate income and spending cards, a monthly trend chart, and recent transactions.",
    previewCaption:
      "Illustrative account, not live financial data. Your totals depend on the transactions you record.",
    highlights: {
      budgets: "Budgets that make sense",
      csv: "CSV import & export",
      openSource: "Open source, by design",
    },
  },
  how: {
    badge: "A simpler starting point",
    title: ["Less money guesswork.", "More everyday confidence."],
    description:
      "You don’t need a perfect spreadsheet. Start with one pocket and one transaction.",
    steps: [
      {
        title: "Choose your currency",
        text: "Set up your account with the currency you use every day.",
      },
      {
        title: "Give your money a plan",
        text: "Create pockets for groceries, rent, or your next adventure.",
      },
      {
        title: "Record it. See what’s left.",
        text: "Add your first transaction and watch your pocket update.",
      },
    ],
  },
  pockets: {
    eyebrow: "A place for every priority",
    title: ["Your budget.", "In little, useful pockets."],
    description:
      "A pocket is a spending limit, not another bank account. Give each priority an amount, then see what’s still available as you go.",
    points: [
      "See budget, spending, and remaining at a glance",
      "Repeat monthly without rebuilding your plan",
      "Choose how unused budget rolls over",
    ],
    link: "Find your rhythm",
    card: {
      badge: "Monthly pocket",
      name: "Groceries",
      leftLabel: "Left to spend",
      left: "IDR 2,750,000",
      budgetLabel: "Monthly budget",
      budget: "IDR 3,000,000",
      spentLabel: "Spending recorded",
      spent: "IDR 250,000",
      caption: "Example only · 3M budget − 250k spent = 2.75M left",
    },
  },
  situations: {
    badge: "Made for your kind of month",
    title: ["A little structure.", "A lot of flexibility."],
    tabsLabel: "Budgeting situations",
    scenarios: {
      everyday: {
        label: "Everyday spending",
        title: "Little purchases. A clearer picture.",
        description:
          "Record a coffee, groceries, or your monthly bills. Give each expense a pocket so you know what’s left for the rest of the month.",
        caption: "Example transactions · manually recorded",
        rows: [
          {
            label: "Weekly groceries",
            detail: "Groceries pocket",
            amount: "− IDR 220,000",
          },
          {
            label: "Morning coffee",
            detail: "Eating out pocket",
            amount: "− IDR 30,000",
          },
          {
            label: "Monthly salary",
            detail: "Income · separate from spending",
            amount: "+ IDR 8,000,000",
          },
        ],
        note: "Income and expenses stay separate. Your budget reflects what you record.",
      },
      busy: {
        label: "Busy days",
        title: "A busy week doesn’t need a busy spreadsheet.",
        description:
          "Enter several transactions together, or bring in a CSV file. Check dates, pockets, and totals before saving your records.",
        caption: "Your catch-up checklist",
        rows: [
          {
            label: "Add multiple transactions",
            detail: "Keep your entries together",
            amount: "01",
          },
          {
            label: "Import a CSV",
            detail: "Use a template or your own file",
            amount: "02",
          },
          {
            label: "Review before saving",
            detail: "Check totals and flagged rows",
            amount: "03",
          },
        ],
        note: "Use the original transaction dates when catching up on previous days.",
      },
      planning: {
        label: "Months ahead",
        title: "Plan ahead. Leave room for real life.",
        description:
          "Copy a month’s budgets into the next three months, then adjust each month. Repeat the pockets that work without starting from scratch.",
        caption: "Example three-month plan · base budgets",
        rows: [
          { label: "Month one", detail: "Groceries", amount: "IDR 3,000,000" },
          { label: "Month two", detail: "Groceries", amount: "IDR 3,000,000" },
          {
            label: "Month three",
            detail: "Groceries",
            amount: "IDR 3,000,000",
          },
        ],
        note: "Carryover is confirmed when the month starts. It is not new income.",
      },
    },
  },
  faq: {
    badge: "A few things worth knowing",
    title: "Good questions. Clear answers.",
    questions: [
      {
        question: "What is a budget pocket?",
        answer:
          "A pocket is an amount you set aside in your plan for something like groceries, rent, or eating out. Record expenses against it to see what remains. It does not move money between bank accounts.",
      },
      {
        question: "Do I need to connect my bank?",
        answer:
          "No. Add transactions yourself or import them from a CSV file. Pitipal’s summaries depend on the records you enter; the remaining budget is not your bank balance.",
      },
      {
        question: "Can I catch up on several days of transactions?",
        answer:
          "Yes. Use Add multiple for a batch of entries, or import a CSV for a larger list. Keep each transaction’s original date and review the totals before saving.",
      },
      {
        question: "What happens to last month’s unused budget?",
        answer:
          "Choose a rollover rule for your pocket: reset, carry over, or carry a percentage. With carryover, this month’s allowance is its base budget plus the eligible unused amount—not automatically double. For example, a 3M base plus 500k carried over gives you 3.5M to spend. Carryover is not income.",
      },
      {
        question: "Is Pitipal free and open source?",
        answer:
          "The software is open source under the AGPL-3.0 license, so you can host it yourself for free. Hosting, support, and data practices depend on the deployment; read the privacy and usage information before entering sensitive data.",
      },
      {
        question: "What does it cost to use Pitipal here?",
        answer:
          "Every account starts with 30 days of everything, without a credit card. After that you can stay on the free plan: 3 spending pockets a month, 3 months of history, and unlimited transactions added one at a time. The paid plan brings back unlimited pockets, all your history, CSV import, future months, and credit card and investment tracking. Your records are always kept, and export works on every plan.",
      },
    ],
    privacyBefore: "Your data matters. Read our ",
    privacyLink: "privacy information (new tab)",
    privacyAfter: " before getting started.",
  },
  closing: {
    title: ["Make a little room", "for peace of mind."],
    description:
      "Start with your currency, one pocket, and your first transaction. Build a plan that feels like you.",
  },
  footer: {
    tagline: "A little more clarity. A little more control.",
    navLabel: "Data and usage information",
    source: "Source on GitHub",
    newTab: " (new tab)",
    privacy: "Privacy information (new tab)",
    usage: "Usage information (new tab)",
    about: "About Pitipal",
    license: "Open-source software · AGPL-3.0",
  },
};

const id: typeof en = {
  skipToContent: "Langsung ke konten",
  homeLabel: "Beranda Pitipal",
  mainNavLabel: "Navigasi utama",
  languageLabel: "Bahasa",
  nav: {
    howItWorks: "Cara kerja",
    features: "Fitur",
    faq: "FAQ",
    about: "Tentang",
  },
  signIn: "Masuk",
  getStarted: "Mulai",
  getStartedFree: "Mulai gratis",
  hero: {
    badge: "Biar urusan duit sehari-hari lebih jelas",
    title: ["Tahu sisa duitmu.", "Jajan jadi tenang."],
    description:
      "Atur budget buat hal-hal yang penting. Catat pengeluaran, lihat sisanya, dan sisain ruang buat yang kamu pengin.",
    reassurance: "Tanpa kartu kredit. Nggak perlu sambungin rekening bank.",
    previewLabel: "Intip isi Pitipal · data contoh",
    previewAlt:
      "Contoh dashboard Pitipal yang nampilin sisa budget, kartu pemasukan dan pengeluaran yang terpisah, grafik tren bulanan, dan transaksi terbaru.",
    previewCaption:
      "Ini akun contoh, bukan data keuangan asli. Angka di akunmu ngikutin transaksi yang kamu catat.",
    highlights: {
      budgets: "Budget yang masuk akal",
      csv: "Impor & ekspor CSV",
      openSource: "Open source dari awal",
    },
  },
  how: {
    badge: "Mulainya gampang",
    title: ["Stop nebak-nebak.", "Jadi lebih pede."],
    description:
      "Nggak perlu spreadsheet yang sempurna. Mulai aja dari satu kantong dan satu transaksi.",
    steps: [
      {
        title: "Pilih mata uangmu",
        text: "Atur akun pakai mata uang yang kamu pakai sehari-hari.",
      },
      {
        title: "Kasih uangmu rencana",
        text: "Bikin kantong buat belanja dapur, bayar kos, atau liburan berikutnya.",
      },
      {
        title: "Catat, terus lihat sisanya",
        text: "Masukin transaksi pertamamu dan lihat kantongmu langsung ke-update.",
      },
    ],
  },
  pockets: {
    eyebrow: "Tiap prioritas punya tempatnya",
    title: ["Budget kamu.", "Dibagi per kantong."],
    description:
      "Kantong itu batas pengeluaran, bukan rekening bank baru. Kasih jatah buat tiap prioritas, terus pantau sisanya sambil jalan.",
    points: [
      "Budget, pengeluaran, dan sisanya kelihatan sekilas",
      "Ulang tiap bulan tanpa nyusun rencana dari nol",
      "Pilih sendiri sisa budget mau dibawa ke bulan depan atau nggak",
    ],
    link: "Cari ritme yang cocok",
    card: {
      badge: "Kantong bulanan",
      name: "Belanja dapur",
      leftLabel: "Sisa yang bisa dipakai",
      left: "Rp 2.750.000",
      budgetLabel: "Budget bulanan",
      budget: "Rp 3.000.000",
      spentLabel: "Pengeluaran tercatat",
      spent: "Rp 250.000",
      caption:
        "Cuma contoh · budget 3 juta − terpakai 250 ribu = sisa 2,75 juta",
    },
  },
  situations: {
    badge: "Cocok buat bulan yang kayak gimana pun",
    title: ["Sedikit lebih teratur.", "Tetap fleksibel."],
    tabsLabel: "Situasi budgeting",
    scenarios: {
      everyday: {
        label: "Belanja harian",
        title: "Jajan kecil-kecil. Gambarannya jadi jelas.",
        description:
          "Catat kopi, belanja dapur, atau tagihan bulanan. Masukin tiap pengeluaran ke kantongnya, biar kamu tahu sisanya buat sampai akhir bulan.",
        caption: "Contoh transaksi · dicatat manual",
        rows: [
          {
            label: "Belanja mingguan",
            detail: "Kantong Belanja dapur",
            amount: "− Rp 220.000",
          },
          {
            label: "Kopi pagi",
            detail: "Kantong Makan di luar",
            amount: "− Rp 30.000",
          },
          {
            label: "Gaji bulanan",
            detail: "Pemasukan · dipisah dari pengeluaran",
            amount: "+ Rp 8.000.000",
          },
        ],
        note: "Pemasukan dan pengeluaran dipisah. Budget-mu ngikutin apa yang kamu catat.",
      },
      busy: {
        label: "Lagi sibuk",
        title: "Minggu yang padat nggak butuh spreadsheet yang ribet.",
        description:
          "Masukin beberapa transaksi sekaligus, atau impor dari file CSV. Cek dulu tanggal, kantong, dan totalnya sebelum disimpan.",
        caption: "Checklist buat ngejar catatan",
        rows: [
          {
            label: "Tambah beberapa transaksi sekaligus",
            detail: "Catatanmu tetap ngumpul di satu tempat",
            amount: "01",
          },
          {
            label: "Impor CSV",
            detail: "Pakai template atau file kamu sendiri",
            amount: "02",
          },
          {
            label: "Cek dulu sebelum disimpan",
            detail: "Lihat total dan baris yang ditandai",
            amount: "03",
          },
        ],
        note: "Pakai tanggal asli transaksinya waktu ngejar catatan hari-hari sebelumnya.",
      },
      planning: {
        label: "Rencana ke depan",
        title: "Rencanain dari sekarang. Sisain ruang buat yang tak terduga.",
        description:
          "Salin budget satu bulan ke tiga bulan berikutnya, terus sesuaikan tiap bulannya. Kantong yang udah cocok tinggal diulang, nggak perlu mulai dari nol.",
        caption: "Contoh rencana tiga bulan · budget dasar",
        rows: [
          {
            label: "Bulan pertama",
            detail: "Belanja dapur",
            amount: "Rp 3.000.000",
          },
          {
            label: "Bulan kedua",
            detail: "Belanja dapur",
            amount: "Rp 3.000.000",
          },
          {
            label: "Bulan ketiga",
            detail: "Belanja dapur",
            amount: "Rp 3.000.000",
          },
        ],
        note: "Sisa bulan lalu baru dikonfirmasi pas bulannya mulai. Itu bukan pemasukan baru.",
      },
    },
  },
  faq: {
    badge: "Beberapa hal yang perlu kamu tahu",
    title: "Pertanyaannya wajar. Jawabannya jelas.",
    questions: [
      {
        question: "Kantong budget itu apa sih?",
        answer:
          "Kantong (di aplikasi namanya pocket) itu jatah yang kamu sisihin di rencanamu buat hal tertentu, misalnya belanja dapur, bayar kos, atau makan di luar. Catat pengeluaran ke kantong itu buat lihat sisanya. Kantong nggak mindahin uang antar rekening bank.",
      },
      {
        question: "Harus sambungin rekening bank?",
        answer:
          "Nggak. Transaksi kamu catat sendiri atau impor dari file CSV. Ringkasan di Pitipal ngikutin catatan yang kamu masukin, jadi sisa budget itu bukan saldo rekeningmu.",
      },
      {
        question: "Bisa ngejar catatan beberapa hari sekaligus?",
        answer:
          "Bisa. Pakai Add multiple buat masukin beberapa transaksi sekaligus, atau impor CSV kalau daftarnya panjang. Tetap pakai tanggal asli tiap transaksi dan cek totalnya sebelum disimpan.",
      },
      {
        question: "Sisa budget bulan lalu ke mana?",
        answer:
          "Kamu pilih aturan rollover buat tiap kantong: reset, bawa semua sisanya, atau bawa sekian persen. Kalau sisanya dibawa, jatah bulan ini jadi budget dasar ditambah sisa yang boleh dibawa, bukan otomatis dobel. Contohnya, budget dasar 3 juta ditambah sisa 500 ribu berarti kamu punya 3,5 juta buat dipakai. Sisa yang dibawa itu bukan pemasukan.",
      },
      {
        question: "Pitipal gratis dan open source?",
        answer:
          "Software-nya open source dengan lisensi AGPL-3.0, jadi kamu bisa jalanin sendiri gratis. Soal hosting, dukungan, dan pengelolaan data tergantung tempat Pitipal dijalankan, jadi baca dulu info privasi dan penggunaannya sebelum masukin data sensitif.",
      },
      {
        question: "Pakai Pitipal di sini bayar berapa?",
        answer:
          "Tiap akun dapat 30 hari pertama dengan semua fitur, tanpa kartu kredit. Setelah itu kamu bisa lanjut di paket gratis: 3 kantong pengeluaran per bulan, riwayat 3 bulan, dan transaksi tanpa batas yang dicatat satu per satu. Paket berbayar ngasih kantong tanpa batas, semua riwayat, impor CSV, rencana bulan depan, serta pencatatan kartu kredit dan investasi. Catatanmu selalu disimpan, dan ekspor bisa dipakai di semua paket.",
      },
      {
        question: "Aplikasinya udah bahasa Indonesia?",
        answer:
          "Belum. Buat sekarang tampilan di dalam aplikasinya masih bahasa Inggris. Kamu tetap bisa pakai Rupiah sebagai mata uang.",
      },
    ],
    privacyBefore: "Datamu penting. Baca dulu ",
    privacyLink: "info privasi (tab baru, bahasa Inggris)",
    privacyAfter: " sebelum mulai.",
  },
  closing: {
    title: ["Sisain ruang", "buat hati tenang."],
    description:
      "Mulai dari mata uangmu, satu kantong, dan transaksi pertamamu. Susun rencana yang kamu banget.",
  },
  footer: {
    tagline: "Sedikit lebih jelas. Sedikit lebih terkendali.",
    navLabel: "Info data dan penggunaan",
    source: "Kode sumber di GitHub",
    newTab: " (tab baru)",
    privacy: "Info privasi (tab baru)",
    usage: "Info penggunaan (tab baru)",
    about: "Tentang Pitipal",
    license: "Software open source · AGPL-3.0",
  },
};

export const landingCopy: Record<LandingLocale, typeof en> = { en, id };
