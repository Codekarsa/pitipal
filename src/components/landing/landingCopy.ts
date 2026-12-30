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
  skipToContent: "Langsung ke isi halaman",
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
    badge: "Catatan keuangan yang nggak bikin pusing",
    title: ["Jajan tetap jalan,", "budget tetap aman."],
    description:
      "Bagi budget bulananmu, catat pengeluarannya, dan lihat masih bisa jajan berapa sampai akhir bulan.",
    reassurance: "Nggak perlu kartu kredit atau sambungin rekening bank.",
    previewLabel: "Intip isi Pitipal · data contoh",
    previewAlt:
      "Contoh dashboard Pitipal: sisa budget, kartu pemasukan dan pengeluaran, grafik tren bulanan, dan transaksi terbaru.",
    previewCaption:
      "Ini cuma akun contoh. Angka di akunmu nanti sesuai transaksi yang kamu catat.",
    highlights: {
      budgets: "Budget per kebutuhan",
      csv: "Impor & ekspor CSV",
      openSource: "Open source",
    },
  },
  how: {
    badge: "Mulainya gampang",
    title: ["Nggak harus jago", "ngatur duit."],
    description:
      "Nggak usah bikin spreadsheet yang rapi dulu. Mulai dari satu kantong dan satu transaksi aja.",
    steps: [
      {
        title: "Pilih mata uang",
        text: "Rupiah, atau mata uang lain yang biasa kamu pakai.",
      },
      {
        title: "Bagi budget ke kantong",
        text: "Misalnya buat belanja dapur, bayar kos, atau liburan.",
      },
      {
        title: "Catat pengeluaran, cek sisanya",
        text: "Tiap kamu nyatat transaksi, sisa di kantongnya langsung berubah.",
      },
    ],
  },
  pockets: {
    eyebrow: "Kenalan sama kantong",
    title: ["Tiap kebutuhan", "ada kantongnya."],
    description:
      "Kantong itu jatah pengeluaran, bukan rekening baru. Tentuin jatah buat tiap kebutuhan, nanti kelihatan sisanya tinggal berapa.",
    points: [
      "Budget, pengeluaran, sama sisanya langsung kelihatan",
      "Bisa diulang tiap bulan, nggak perlu bikin dari awal lagi",
      "Ada sisa? Kamu yang tentuin mau dibawa ke bulan depan atau nggak",
    ],
    link: "Lihat contohnya",
    card: {
      badge: "Kantong bulanan",
      name: "Belanja dapur",
      leftLabel: "Sisa budget",
      left: "Rp 2.750.000",
      budgetLabel: "Budget bulan ini",
      budget: "Rp 3.000.000",
      spentLabel: "Udah kepakai",
      spent: "Rp 250.000",
      caption: "Contoh aja · budget 3 juta − kepakai 250 ribu = sisa 2,75 juta",
    },
  },
  situations: {
    badge: "Tiap bulan ceritanya beda",
    title: ["Budget rapi,", "hidup tetap santai."],
    tabsLabel: "Contoh pemakaian",
    scenarios: {
      everyday: {
        label: "Sehari-hari",
        title: "Cuma jajan receh, kok jadi banyak?",
        description:
          "Ngopi, belanja dapur, bayar tagihan, catat aja semuanya. Masukin ke kantongnya masing-masing, biar tahu jatah sampai akhir bulan tinggal berapa.",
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
            detail: "Pemasukan",
            amount: "+ Rp 8.000.000",
          },
        ],
        note: "Pemasukan dan pengeluaran dicatat terpisah. Sisa budget dihitung dari transaksi yang kamu catat.",
      },
      busy: {
        label: "Lagi sibuk",
        title: "Belum sempat nyatat? Rapel aja.",
        description:
          "Masukin beberapa transaksi sekaligus, atau impor dari file CSV. Sebelum disimpan, cek dulu tanggal, kantong, sama totalnya.",
        caption: "Cara ngerapel catatan",
        rows: [
          {
            label: "Masukin beberapa transaksi",
            detail: "Sekaligus, nggak perlu satu-satu",
            amount: "01",
          },
          {
            label: "Atau impor CSV",
            detail: "Pakai template atau file sendiri",
            amount: "02",
          },
          {
            label: "Cek dulu, baru simpan",
            detail: "Lihat total dan baris yang ditandai",
            amount: "03",
          },
        ],
        note: "Isi tanggalnya sesuai hari transaksinya, ya, bukan hari kamu nyatat.",
      },
      planning: {
        label: "Bulan depan",
        title: "Budget tiga bulan ke depan, tinggal salin.",
        description:
          "Budget yang udah pas bisa langsung disalin ke tiga bulan berikutnya. Kalau ada bulan yang kebutuhannya beda, tinggal diubah.",
        caption: "Contoh budget tiga bulan · belum termasuk sisa bulan lalu",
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
        note: "Sisa bulan sebelumnya baru ditambahin pas bulannya mulai, dan nggak dihitung sebagai pemasukan.",
      },
    },
  },
  faq: {
    badge: "FAQ",
    title: "Yang sering ditanyain",
    questions: [
      {
        question: "Kantong itu apa, sih?",
        answer:
          "Kantong itu jatah buat satu kebutuhan, misalnya belanja dapur, bayar kos, atau makan di luar. Tiap ada pengeluaran, catat di kantongnya biar kelihatan sisanya. Uangmu tetap di rekening, nggak dipindahin ke mana-mana. Di aplikasi, namanya “pocket”.",
      },
      {
        question: "Harus sambungin rekening bank?",
        answer:
          "Nggak perlu. Kamu catat sendiri transaksinya atau impor dari file CSV. Karena hitungannya dari catatanmu, sisa budget di Pitipal bisa beda sama saldo di rekening.",
      },
      {
        question: "Kalau beberapa hari lupa nyatat, gimana?",
        answer:
          "Tinggal dirapel. Pakai “Add multiple” buat masukin beberapa transaksi sekaligus, atau impor CSV kalau transaksinya banyak. Isi tanggalnya sesuai hari transaksinya, terus cek totalnya sebelum disimpan.",
      },
      {
        question: "Kalau budget bulan lalu masih sisa, gimana?",
        answer:
          "Bisa kamu atur di tiap kantong: mulai lagi dari jatah awal, bawa semua sisanya, atau bawa sekian persen aja. Misalnya jatahmu 3 juta dan ada sisa 500 ribu yang dibawa, berarti bulan ini kamu punya 3,5 juta. Sisa ini nggak dihitung sebagai pemasukan.",
      },
      {
        question: "Pitipal gratis? Open source juga?",
        answer:
          "Kode Pitipal open source dengan lisensi AGPL-3.0, jadi bisa kamu jalanin sendiri gratis. Soal hosting, bantuan, dan pengelolaan data, tergantung siapa yang ngejalanin Pitipal-nya. Jadi, baca dulu info privasi dan penggunaannya sebelum masukin data sensitif.",
      },
      {
        question: "Kalau pakai Pitipal di sini, bayar berapa?",
        answer:
          "30 hari pertama semua fiturnya bisa kamu pakai, tanpa kartu kredit. Setelah itu, kamu bisa lanjut pakai paket gratis: 3 kantong pengeluaran per bulan, riwayat 3 bulan, dan catat transaksi satu per satu sepuasnya. Kalau pilih paket berbayar, kantongnya nggak dibatasi, semua riwayat kebuka, dan kamu bisa impor CSV, bikin rencana buat bulan-bulan berikutnya, serta nyatat kartu kredit dan investasi. Catatanmu tetap disimpan dan bisa diekspor di paket mana pun.",
      },
      {
        question: "Aplikasinya udah pakai bahasa Indonesia?",
        answer:
          "Belum, tampilan aplikasinya masih bahasa Inggris. Tapi mata uangnya udah bisa pakai Rupiah.",
      },
    ],
    privacyBefore: "Sebelum mulai, baca dulu ",
    privacyLink: "info privasinya (tab baru, bahasa Inggris)",
    privacyAfter: ", ya.",
  },
  closing: {
    title: ["Yuk, mulai catat", "dari hari ini."],
    description:
      "Pilih mata uang, bikin satu kantong, catat satu transaksi. Segitu dulu juga cukup.",
  },
  footer: {
    tagline: "Biar jelas duitnya ke mana.",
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
