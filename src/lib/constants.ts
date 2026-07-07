export const SITE = {
  name: "Bomeka",
  tagline: "Klinik & Wellness Premium",
  description:
    "Klinik umum, klinik estetik, mommy & baby spa, serta body spa dan wellness dengan standar premium untuk Anda dan keluarga.",
  phone: "+62 812-3456-7890",
  email: "halo@bomeka.co.id",
  address: "Jl. Sehat Sejahtera No. 42, Jakarta Selatan 12120",
  googleMapsUrl: "https://maps.google.com/?q=Bomeka+Clinic+Jakarta",
};

export const NAV_LINKS = [
  { label: "Beranda", href: "/" },
  { label: "Layanan", href: "/layanan" },
  { label: "News", href: "/news" },
  { label: "Events", href: "/events" },
  { label: "Tentang", href: "/tentang" },
  { label: "Kontak", href: "/kontak" },
];

export const SERVICES = [
  {
    slug: "klinik-umum",
    title: "Klinik Umum",
    subtitle: "Perawatan kesehatan primer untuk seluruh keluarga",
    description:
      "Layanan medis umum dengan dokter berpengalaman. Pemeriksaan rutin, konsultasi kesehatan, vaksinasi, dan penanganan penyakit umum.",
    longDescription:
      "Klinik Umum Bomeka menyediakan layanan kesehatan primer yang komprehensif untuk Anda dan keluarga. Didukung oleh dokter umum berpengalaman dan perawat terlatih, kami siap menangani berbagai kebutuhan medis Anda.",
    icon: "Stethoscope",
    duration: "30 menit",
    priceRange: "Rp 150.000 - Rp 350.000",
    features: [
      {
        name: "Konsultasi Dokter Umum",
        desc: "Pemeriksaan dan konsultasi kesehatan menyeluruh",
        price: "Rp 150.000",
      },
      {
        name: "Medical Check-Up Dasar",
        desc: "Pemeriksaan tekanan darah, gula darah, kolesterol",
        price: "Rp 250.000",
      },
      {
        name: "Vaksinasi",
        desc: "Vaksinasi lengkap untuk dewasa dan anak",
        price: "Rp 200.000",
      },
      {
        name: "Perawatan Luka Ringan",
        desc: "Pembersihan dan perawatan luka profesional",
        price: "Rp 100.000",
      },
      {
        name: "Tes Laboratorium",
        desc: "Pemeriksaan darah, urin, dan tes diagnostik",
        price: "Rp 150.000",
      },
      {
        name: "Surat Keterangan Sehat",
        desc: "Penerbitan surat keterangan sehat resmi",
        price: "Rp 75.000",
      },
    ],
  },
  {
    slug: "klinik-estetik",
    title: "Klinik Estetik",
    subtitle: "Perawatan kecantikan dengan teknologi modern",
    description:
      "Rangkaian perawatan estetik medis untuk kulit wajah, tubuh, dan peremajaan dengan hasil optimal dan aman di bawah pengawasan dokter.",
    longDescription:
      "Klinik Estetik Bomeka menghadirkan solusi kecantikan medis berbasis teknologi terkini. Setiap prosedur dilakukan oleh dokter estetik bersertifikasi dengan pendekatan personal untuk hasil natural dan maksimal.",
    icon: "Sparkle",
    duration: "45-90 menit",
    priceRange: "Rp 350.000 - Rp 2.500.000",
    features: [
      {
        name: "Facial Treatment",
        desc: "Deep cleansing, exfoliation, dan nutrisi kulit wajah",
        price: "Rp 350.000",
      },
      {
        name: "Chemical Peeling",
        desc: "Pengelupasan sel kulit mati untuk regenerasi",
        price: "Rp 500.000",
      },
      {
        name: "Laser Treatment",
        desc: "Perawatan pigmentasi, bekas jerawat, dan pori-pori",
        price: "Rp 850.000",
      },
      {
        name: "Botox & Filler",
        desc: "Peremajaan wajah non-bedah oleh dokter estetik",
        price: "Rp 2.500.000",
      },
      {
        name: "PRP Therapy",
        desc: "Terapi plasma kaya trombosit untuk regenerasi kulit",
        price: "Rp 1.500.000",
      },
      {
        name: "Skin Booster",
        desc: "Hidrasi dan nutrisi intensif untuk kulit glowing",
        price: "Rp 750.000",
      },
    ],
  },
  {
    slug: "mommy-baby-spa",
    title: "Mommy & Baby Spa",
    subtitle: "Perawatan ibu dan buah hati dalam satu tempat",
    description:
      "Pengalaman spa yang aman dan nyaman untuk ibu hamil, ibu menyusui, dan bayi. Dirancang untuk bonding dan relaksasi optimal.",
    longDescription:
      "Mommy & Baby Spa Bomeka adalah ruang khusus yang dirancang untuk kesejahteraan ibu dan bayi. Dengan terapis tersertifikasi, perlengkapan premium, dan lingkungan yang higienis, kami menciptakan pengalaman yang menenangkan bagi keduanya.",
    icon: "Heart",
    duration: "45-60 menit",
    priceRange: "Rp 200.000 - Rp 600.000",
    features: [
      {
        name: "Prenatal Massage",
        desc: "Pijat aman dan nyaman untuk ibu hamil",
        price: "Rp 350.000",
      },
      {
        name: "Postnatal Massage",
        desc: "Pijat pemulihan pasca melahirkan",
        price: "Rp 400.000",
      },
      {
        name: "Baby Spa & Swim",
        desc: "Hydrotherapy dan pijat lembut untuk bayi 0-12 bulan",
        price: "Rp 200.000",
      },
      {
        name: "Baby Massage Class",
        desc: "Kelas pijat bayi untuk orang tua bersama instruktur",
        price: "Rp 250.000",
      },
      {
        name: "Breast Care Therapy",
        desc: "Perawatan payudara untuk ibu menyusui",
        price: "Rp 300.000",
      },
      {
        name: "Mom & Baby Bonding",
        desc: "Paket spa ibu dan bayi dalam satu sesi",
        price: "Rp 600.000",
      },
    ],
  },
  {
    slug: "body-spa-wellness",
    title: "Body Spa & Wellness",
    subtitle: "Relaksasi tubuh dan pikiran menyeluruh",
    description:
      "Destinasi relaksasi premium dengan rangkaian treatment body spa, pijat terapi, dan program wellness holistik untuk keseimbangan hidup.",
    longDescription:
      "Body Spa & Wellness Bomeka adalah sanctuary relaksasi di tengah kesibukan kota. Kami menawarkan pengalaman spa holistik dengan teknik tradisional dan modern untuk memulihkan energi, mengurangi stres, dan meningkatkan kesejahteraan Anda.",
    icon: "Flower",
    duration: "60-120 menit",
    priceRange: "Rp 250.000 - Rp 1.200.000",
    features: [
      {
        name: "Traditional Massage",
        desc: "Pijat tradisional Indonesia untuk relaksasi total",
        price: "Rp 250.000",
      },
      {
        name: "Aromatherapy Massage",
        desc: "Pijat dengan essential oil pilihan untuk ketenangan",
        price: "Rp 350.000",
      },
      {
        name: "Hot Stone Therapy",
        desc: "Terapi batu panas untuk melepas ketegangan otot dalam",
        price: "Rp 450.000",
      },
      {
        name: "Body Scrub & Wrap",
        desc: "Lulur dan body mask premium untuk kulit halus bercahaya",
        price: "Rp 400.000",
      },
      {
        name: "Reflexology",
        desc: "Pijat refleksi kaki untuk keseimbangan tubuh",
        price: "Rp 200.000",
      },
      {
        name: "Wellness Retreat Package",
        desc: "Paket lengkap 3 jam: pijat, scrub, facial, sauna",
        price: "Rp 1.200.000",
      },
    ],
  },
];

export const TEAM = [
  {
    name: "dr. Anita Pramesti",
    role: "Dokter Umum",
    desc: "Lulusan FKUI dengan pengalaman 12 tahun di layanan kesehatan primer.",
  },
  {
    name: "dr. Bianca Aurelia, M.Kes",
    role: "Dokter Estetik",
    desc: "Spesialis estetik medis bersertifikasi dengan pelatihan di Korea dan Eropa.",
  },
  {
    name: "Mila Kusuma, S.Ft",
    role: "Fisioterapis Senior",
    desc: "Fisioterapis dengan spesialisasi pre & postnatal care selama 8 tahun.",
  },
  {
    name: "Rina Anggraini",
    role: "Senior Spa Therapist",
    desc: "Terapis spa dengan sertifikasi internasional dan pengalaman 10 tahun.",
  },
];

export const TESTIMONIALS = [
  {
    quote: "Pertama kali ke Bomeka untuk facial dan langsung jatuh cinta. Tempatnya bersih, staff ramah, hasilnya natural banget — gak overclaimed.",
    name: "Karina Putri",
    role: "Ibu Rumah Tangga",
  },
  {
    quote: "Bawa bayi ke baby spa di sini tuh tenang banget. Terapisnya sabar, tempatnya higienis. Anak saya tidur nyenyak habis sesi.",
    name: "Dewi Sartika",
    role: "Working Mom",
  },
  {
    quote: "Wellness retreat package-nya worth every rupiah. 3 jam pure relaxation, keluar berasa kayak orang baru.",
    name: "Maya Indira",
    role: "Konsultan Bisnis",
  },
];
