import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();

const CATEGORY_SEEDS = [
  {
    slug: "ice-breaking",
    name: "Ice Breaking",
    description:
      "Pecah keheningan dan ciptakan suasana yang menyenangkan lewat canda dan tawa.",
    accentColor: "#facc15",
    coverImage: "/cards/ice-breaking/cover-icebreaking.webp",
    sortOrder: 1,
    cards: [
      {
        content:
          "Kalau kamu dapat kesempatan makan malam bersama seseorang yang terkenal, siapa yang akan kamu ajak?",
        frontImage: "/cards/ice-breaking/front-icebreaking.webp",
        sortOrder: 1,
      },
      { content: "Kalau bisa menguasai satu keahlian baru dalam semalam, apa yang ingin kamu kuasai?", sortOrder: 2 },
      { content: "Hal paling unik yang pernah kamu makan — atau yang paling ingin kamu coba?", sortOrder: 3 },
      { content: "Kalau akhir pekan ini tidak boleh di rumah, kamu akan pergi ke mana dan bersama siapa?", sortOrder: 4 },
      { content: "Lagu apa yang selalu membuatmu ikut bernyanyi tanpa sadar?", sortOrder: 5 },
      { content: "Kapan terakhir kali kamu tertawa sampai sakit perut? Ceritakan singkat.", sortOrder: 6 },
      { content: "Kalau hari ini libur total tanpa rencana apa pun, apa yang akan kamu lakukan?", sortOrder: 7 },
      { content: "Film atau serial apa yang paling sering kamu tonton ulang?", sortOrder: 8 },
      { content: "Kemampuan super apa yang paling kamu inginkan, dan kenapa itu?", sortOrder: 9 },
      { content: "Satu hal kecil yang membuat harimu lebih baik belakangan ini?", sortOrder: 10 },
    ],
  },
  {
    slug: "god",
    name: "God",
    description:
      "Saling mengenal lebih dalam lewat pertanyaan tentang iman, doa, dan pergumulan.",
    accentColor: "#38bdf8",
    coverImage: "/cards/god/cover-god.webp",
    sortOrder: 2,
    cards: [
      {
        content:
          "Apa yang menjadi peganganmu belakangan ini? Jelaskan mengapa hal itu berkesan bagimu.",
        frontImage: "/cards/god/front-god.webp",
        sortOrder: 1,
      },
      { content: "Bagaimana cara kamu paling merasa dekat dengan Tuhan?", sortOrder: 2 },
      { content: "Ceritakan doa yang paling berkesan bagimu sampai hari ini.", sortOrder: 3 },
      { content: "Hal apa yang paling sulit kamu serahkan kepada Tuhan belakangan ini?", sortOrder: 4 },
      { content: "Ayat, lagu, atau kutipan apa yang sedang kamu renungkan sekarang?", sortOrder: 5 },
      { content: "Kapan terakhir kali kamu merasa doamu dijawab? Ceritakan.", sortOrder: 6 },
      { content: "Bagaimana imanmu berkembang dalam setahun terakhir?", sortOrder: 7 },
      { content: "Kegiatan pelayanan atau ibadah apa yang paling ingin kamu coba?", sortOrder: 8 },
      { content: "Siapa orang yang paling memengnamu secara rohani, dan bagaimana caranya?", sortOrder: 9 },
      { content: "Hal apa yang paling ingin kamu syukuri hari ini?", sortOrder: 10 },
    ],
  },
  {
    slug: "yourself",
    name: "Yourself",
    description:
      "Ceritakan siapa dirimu, apa yang kamu suka, dan hal-hal yang sedang kamu kejar.",
    accentColor: "#f97316",
    coverImage: "/cards/yourself/cover-yourself.webp",
    sortOrder: 3,
    cards: [
      {
        content: "Apa yang dapat membuatmu rileks?",
        frontImage: "/cards/yourself/front-yourself.webp",
        sortOrder: 1,
      },
      { content: "Ceritakan momen minggu ini yang paling kamu syukuri.", sortOrder: 2 },
      { content: "Hal apa yang sedang kamu kerjakan dan ingin kamu selesaikan?", sortOrder: 3 },
      { content: "Bagaimana cara terbaikmu menghadapi stres?", sortOrder: 4 },
      { content: "Kekuatan apa yang paling kamu hargai dari dirimu sendiri?", sortOrder: 5 },
      { content: "Hal apa yang ingin kamu pelajari tahun ini?", sortOrder: 6 },
      { content: "Ceritakan tentang hari terbaikmu bulan ini.", sortOrder: 7 },
      { content: "Apa impian kecilmu yang masih ingin kamu wujudkan?", sortOrder: 8 },
      { content: "Hal apa yang selalu membuatmu semangat di pagi hari?", sortOrder: 9 },
      { content: "Bagaimana kamu ingin berkembang lima tahun dari sekarang?", sortOrder: 10 },
    ],
  },
  {
    slug: "community",
    name: "Community",
    description:
      "Jalin relasi yang lebih berarti dengan berbagi cerita tentang orang-orang di sekitarmu.",
    accentColor: "#4ade80",
    coverImage: "/cards/community/cover-community.webp",
    sortOrder: 4,
    cards: [
      {
        content:
          "Ceritakan satu orang yang sangat berarti dalam membentuk siapa dirimu hari ini.",
        frontImage: "/cards/community/front-community.webp",
        sortOrder: 1,
      },
      { content: "Dari siapa kamu paling sering belajar hal baru belakangan ini?", sortOrder: 2 },
      { content: "Bagaimana cara terbaikmu membangun pertemanan baru?", sortOrder: 3 },
      { content: "Hal apa yang paling kamu hargai dari komunitasmu sekarang?", sortOrder: 4 },
      { content: "Ceritakan pengalaman membantu orang lain yang berkesan bagimu.", sortOrder: 5 },
      { content: "Siapa teman yang selalu bisa kamu andalkan? Apa yang membuatnya begitu?", sortOrder: 6 },
      { content: "Bagaimana kamu menunjukkan bahwa kamu peduli kepada orang lain?", sortOrder: 7 },
      { content: "Hal apa yang ingin kamu ubah dari lingkunganmu, jika bisa?", sortOrder: 8 },
      { content: "Ceritakan tentang komunitas atau kelompok yang pernah kamu ikuti.", sortOrder: 9 },
      { content: "Bagaimana kamu ingin berkontribusi untuk orang lain minggu ini?", sortOrder: 10 },
    ],
  },
  {
    slug: "action-plan",
    name: "Action Plan",
    description:
      "Tutup sesi dengan komitmen kecil yang bisa kalian jalani di beberapa hari ke depan.",
    accentColor: "#ef233c",
    coverImage: "/cards/action-plan/cover-actionplan.webp",
    sortOrder: 5,
    cards: [
      {
        content:
          "Ucapkan kata-kata penyemangat dan hal positif yang kamu dapatkan dari masing-masing. Lakukan secara bergantian.",
        frontImage: "/cards/action-plan/front-actionplan.webp",
        sortOrder: 1,
      },
      { content: "Tulis satu komitmen yang akan kamu jalani minggu ini.", sortOrder: 2 },
      { content: "Hubungi satu orang yang belum lama ini kamu hubungi. Kapan kamu melakukannya?", sortOrder: 3 },
      { content: "Rencanakan satu kebaikan kecil untuk minggu ini — kapan dan bagaimana?", sortOrder: 4 },
      { content: "Pilih satu hal yang ingin kamu kurangi minggu ini. Apa alasannya?", sortOrder: 5 },
      { content: "Sisihkan 15 menit untuk hal yang selalu kamu tunda. Kapan waktunya?", sortOrder: 6 },
      { content: "Ucapkan terima kasih secara langsung kepada satu orang hari ini.", sortOrder: 7 },
      { content: "Pilih satu kebiasaan baru. Apa langkah pertamanya?", sortOrder: 8 },
      { content: "Ceritakan satu hal yang kamu kagumi dari orang terdekatmu, langsung kepadanya.", sortOrder: 9 },
      { content: "Tutup sesi ini dengan doa atau harapan kalian untuk satu sama lain.", sortOrder: 10 },
    ],
  },
];

const GLOBAL_GUIDE = {
  title: "Cara Bermain",
  description:
    "Gunakan Conversation Card untuk memulai percakapan yang bermakna bersama pasangan, teman, atau komunitasmu.",
  sortOrder: 1,
  isPublished: true,
  steps: [
    {
      title: "Langkah 1 — Pemanasan",
      description:
        "Pilih 2–3 kartu dari kategori Ice Breaking. Ciptakan suasana yang menyenangkan dengan canda dan tawa sebelum masuk ke topik yang lebih dalam.",
      sortOrder: 1,
    },
    {
      title: "Langkah 2 — Gali lebih dalam",
      description:
        "Pilih 1 kartu dari setiap kategori God, Yourself, dan Community. Setiap orang bergantian menjawab pertanyaan yang sama sebelum melanjutkan ke pertanyaan berikutnya.",
      sortOrder: 2,
    },
    {
      title: "Langkah 3 — Action plan",
      description:
        "Gunakan 1 kartu Action Plan untuk mengakhiri sesi. Pastikan kalian melakukan apa yang direncanakan di beberapa hari berikutnya.",
      sortOrder: 3,
    },
  ],
};

async function main() {
  console.log("Seeding database...");

  if (!process.env.ADMIN_PASSWORD) {
    console.warn(
      "[WARN] ADMIN_PASSWORD belum diisi di .env — akun admin tidak dibuat. Gunakan `npm run create-admin`.",
    );
  } else {
    const username = process.env.ADMIN_USERNAME || "admin";
    const email = process.env.ADMIN_EMAIL || "admin@example.com";
    const existingAdmin = await prisma.admin.findUnique({ where: { username } });
    if (existingAdmin) {
      console.log(`Admin "${username}" sudah ada, dilewati.`);
    } else {
      const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
      await prisma.admin.create({ data: { username, email, passwordHash } });
      console.log(`Admin "${username}" dibuat.`);
    }
  }

  for (const seed of CATEGORY_SEEDS) {
    const category = await prisma.category.upsert({
      where: { slug: seed.slug },
      update: {
        name: seed.name,
        description: seed.description,
        accentColor: seed.accentColor,
        coverImage: seed.coverImage,
      },
      create: {
        name: seed.name,
        slug: seed.slug,
        description: seed.description,
        accentColor: seed.accentColor,
        coverImage: seed.coverImage,
        sortOrder: seed.sortOrder,
        isActive: true,
        showOnHomepage: true,
      },
    });

    const cardCount = await prisma.card.count({ where: { categoryId: category.id } });
    if (cardCount === 0) {
      await prisma.card.createMany({
        data: seed.cards.map((card) => ({
          categoryId: category.id,
          content: card.content,
          frontImage: card.frontImage ?? null,
          backImage: null,
          sortOrder: card.sortOrder,
          isActive: true,
        })),
      });
      console.log(`Kategori "${category.name}": ${seed.cards.length} kartu dibuat.`);
    } else {
      console.log(`Kategori "${category.name}": sudah punya ${cardCount} kartu, dilewati.`);
    }
  }

  const globalGuide = await prisma.gameGuide.findFirst({
    where: { categoryId: null, title: GLOBAL_GUIDE.title },
  });
  if (!globalGuide) {
    await prisma.gameGuide.create({
      data: {
        categoryId: null,
        title: GLOBAL_GUIDE.title,
        description: GLOBAL_GUIDE.description,
        sortOrder: GLOBAL_GUIDE.sortOrder,
        isPublished: GLOBAL_GUIDE.isPublished,
        steps: { create: GLOBAL_GUIDE.steps },
      },
    });
    console.log('Panduan global "Cara Bermain" dibuat.');
  } else {
    console.log('Panduan global "Cara Bermain" sudah ada, dilewati.');
  }

  console.log("Seed selesai.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
