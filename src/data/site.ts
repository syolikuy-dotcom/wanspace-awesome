/**
 * SATU-SATUNYA file yang perlu kamu edit untuk mengganti isi website.
 * Semua section (Hero, About, Services, Experience, Skills, Projects, Contact)
 * membaca data dari sini.
 */

const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : undefined;

export type Social = { label: string; href: string; icon: "instagram" | "github" | "whatsapp" };
export type Highlight = { label: string; icon: "clock" | "code" | "monitor" };
export type Job = {
  period: string;
  title: string;
  company: string;
  description: string;
  tags: string[];
};
export type SkillGroup = {
  title: string;
  description: string;
  items: { name: string; glyph: string }[];
};
export type Service = {
  title: string;
  description: string;
  icon: "layout" | "server" | "bot";
  points: string[];
};
export type Project = {
  slug: string;
  title: string;
  summary: string;
  details: string;
  stack: string[];
  category: "web" | "api" | "bot";
  thumb: "panel" | "api" | "bot" | "music" | "store" | "repo";
  /** Isi kalau ada screenshot di /public, contoh: "/projects/panel.png" */
  image?: string;
  live?: string;
  repo?: string;
};

/** Tahun mulai ngoding, dipakai untuk menghitung "years" otomatis. */
const START_YEAR = 2021;
const BIRTH_DATE = new Date("2009-08-21");

function ageFrom(birth: Date, now = new Date()): number {
  let age = now.getFullYear() - birth.getFullYear();
  const beforeBirthday =
    now.getMonth() < birth.getMonth() || (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}

const email = "ikhwanajeh@gmail.com";

export const site = {
  url: process.env.NEXT_PUBLIC_SITE_URL ?? vercelUrl ?? "http://localhost:3000",
  name: "Ikhwan Romadon",
  nickname: "Ikhwan",
  firstName: "Ikhwan",
  tagline: "Fullstack Web & Systems Developer",
  description:
    "Portofolio Ikhwan Romadon — pelajar SMAN 7 Kabupaten Tangerang dan Fullstack Developer yang membangun panel server, aplikasi web, platform REST API, aplikasi musik Flutter, dan bot real-time dengan Next.js, TypeScript, Node.js, Python, dan MySQL.",
  roles: ["Fullstack Web Developer", "Systems & Panel Engineer", "API & Music App Builder"],
  intro:
    "Halo! Saya suka ngoding dan membangun sistem end-to-end dari nol. Mulai dari panel manajemen server Node.js/Python, platform REST API, toko digital, hingga aplikasi musik dan kontrol bot real-time.",
  avatar: "/avatar.jpg",
  /** Upload CV kamu ke /public/cv.pdf (nama file harus sama) dan tombol Download CV langsung berfungsi. */
  cv: "/cv.pdf",
  email,
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/wtf.w4n_/", icon: "instagram" },
    { label: "GitHub", href: "https://github.com/syolikuy-dotcom", icon: "github" },
    { label: "WhatsApp", href: "https://wa.me/6283138010670", icon: "whatsapp" },
  ] satisfies Social[],
  highlights: [
    { label: `Coding since ${START_YEAR}`, icon: "clock" },
    { label: "TypeScript & Node.js", icon: "code" },
    { label: "Fullstack & Systems", icon: "monitor" },
  ] satisfies Highlight[],
  stats: { years: Math.max(1, new Date().getFullYear() - START_YEAR), age: ageFrom(BIRTH_DATE) },
  musicPresets: ["Hindia", "Tulus", "NIKI", "Lofi Beats", "Reality Club", "Bernadya"],
  services: [
    {
      title: "Fullstack Web & Panels",
      description:
        "Panel manajemen server, toko produk digital, dan aplikasi web Next.js + TypeScript dengan keamanan berlapis dan UX responsif.",
      icon: "layout",
      points: ["Next.js & React 19", "Server Panels & Auth", "QRIS & Dashboard"],
    },
    {
      title: "REST APIs & Infrastructure",
      description:
        "Arsitektur backend serverless dan VPS dengan streaming SSE, anti-SSRF, rate limiting bertingkat, serta integrasi InnerTube & GitHub API.",
      icon: "server",
      points: ["Node.js & Python", "MySQL & SSE Streams", "API Security"],
    },
    {
      title: "Music Apps & Realtime Bots",
      description:
        "Platform streaming musik lintas platform (Flutter + Express), kontrol bot Minecraft via Socket.IO, dan otomatisasi layanan.",
      icon: "bot",
      points: ["Flutter & InnerTube", "Socket.IO & Mineflayer", "Realtime Control"],
    },
  ] satisfies Service[],
  about: {
    who: "Saya developer yang percaya bahwa arsitektur bersih dan kesederhanaan adalah kunci produk yang tangguh. Fokus saya adalah membangun sistem full-stack yang cepat, aman, dan nyaman digunakan sehari-hari.",
    approach:
      "Di setiap proyek — mulai dari supervisor multi-runtime Node.js/Python hingga streaming musik dan API serverless — saya mengutamakan clean code, validasi keamanan, serta antarmuka yang rapi di desktop maupun mobile.",
    details: [
      { label: "Name", value: "Ikhwan Romadon" },
      { label: "Place of Birth", value: "Tangerang, 21 Agustus 2009" },
      { label: "Location", value: "Kabupaten Tangerang, Banten, Indonesia" },
      { label: "Education", value: "SMAN 7 Kabupaten Tangerang" },
      { label: "Email", value: email },
      { label: "Focus", value: "Fullstack Web, Panels, APIs & Music Apps" },
    ],
  },
  experience: [
    {
      period: "2026",
      title: "Systems & Fullstack Developer",
      company: "cmnty panel",
      description:
        "Membangun panel manajemen server ringan untuk aplikasi Node.js dan Python (VPS, Docker, container) dengan konsol streaming SSE real-time, editor CodeMirror 6, grafik telemetri Recharts, file manager + ZIP, dan kontrol akses RBAC.",
      tags: ["Next.js 15", "TypeScript", "Node.js", "Python", "CodeMirror 6", "Recharts"],
    },
    {
      period: "2026",
      title: "Music Platform & Mobile Developer",
      company: "Archys Music (Lunarellys)",
      description:
        "Mengembangkan platform streaming musik lintas perangkat dengan backend Node.js ESM + Express berbasis YouTube Music InnerTube, proxy audio range-aware, sinkronisasi Google OAuth, serta klien Flutter untuk Android & Desktop.",
      tags: ["Flutter", "Dart", "Node.js", "Express.js", "InnerTube", "Kotlin"],
    },
    {
      period: "2026",
      title: "Fullstack Web Developer",
      company: "Nivo Premium",
      description:
        "Membangun toko produk digital full-stack dalam satu server dengan katalog, deposit saldo QRIS, checkout instan, panel admin, hash Argon2, 2FA TOTP, Google OAuth, Cloudflare Turnstile, audit log, dan worker latar belakang.",
      tags: ["Next.js 15", "TypeScript", "MySQL", "Argon2", "React Query"],
    },
    {
      period: "2025 - 2026",
      title: "API & Developer Tooling Builder",
      company: "Wanspace API & RepoHub",
      description:
        "Merancang Wanspace API (94 endpoint REST gratis di 10 kategori, terminal playground, monitor status SSE, anti-SSRF) dan RepoHub 2.2 (pengelola repository GitHub & Vercel di browser dengan enkripsi AES-256-GCM dan upload ZIP atomik).",
      tags: ["Next.js", "TypeScript", "GitHub API", "SSE", "JSZip", "Tailwind CSS"],
    },
    {
      period: "2025",
      title: "Realtime & Bot Developer",
      company: "SnowyChat v2",
      description:
        "Membangun SnowyChat v2, panel kontrol web full-stack untuk bot AFK Minecraft menggunakan Next.js 16, Socket.IO, Mineflayer, minecraft-protocol, dan SQL.js dalam satu proses server terpadu.",
      tags: ["Next.js 16", "React 19", "Socket.IO", "Mineflayer", "SQL.js"],
    },
  ] satisfies Job[],
  skills: [
    {
      title: "Frontend & Cross-Platform",
      description: "Stack utama untuk membangun antarmuka web modern, interaktif, dan aplikasi lintas perangkat.",
      items: [
        { name: "Next.js", glyph: "next" },
        { name: "React", glyph: "react" },
        { name: "TypeScript", glyph: "typescript" },
        { name: "Tailwind CSS", glyph: "tailwind" },
      ],
    },
    {
      title: "Backend & Infrastructure",
      description: "Fondasi server, manajemen proses, database relasional, dan API keamanan tinggi.",
      items: [
        { name: "Node.js", glyph: "node" },
        { name: "Express.js", glyph: "express" },
        { name: "MySQL", glyph: "mysql" },
        { name: "Python", glyph: "python" },
      ],
    },
    {
      title: "Mobile, Realtime & Tools",
      description: "Pengembangan aplikasi musik, komunikasi real-time, protokol streaming, dan version control.",
      items: [
        { name: "Flutter & Dart", glyph: "flutter" },
        { name: "Socket.IO", glyph: "realtime" },
        { name: "REST & InnerTube", glyph: "api" },
        { name: "Git & GitHub", glyph: "git" },
      ],
    },
  ] satisfies SkillGroup[],
  projects: [
    {
      slug: "cmnty-panel",
      title: "cmnty panel",
      summary:
        "Panel manajemen server self-hosted untuk aplikasi Node.js & Python dengan konsol streaming SSE, telemetri Recharts, dan file editor.",
      details:
        "Dibangun dengan Next.js 15, React 19, TypeScript 5.9, dan Tailwind v4. Mendukung supervisi proses multi-runtime (Node.js & Python), streaming log real-time ANSI via SSE, editor kode CodeMirror 6 (100+ bahasa), telemetri CPU/RAM/disk langsung, arsip ZIP aman, dan kontrol akses berbasis peran (RBAC).",
      stack: ["Next.js 15", "TypeScript", "Tailwind v4", "Node.js", "Python", "CodeMirror 6"],
      category: "web",
      thumb: "panel",
      live: "https://cmnty.eu.cc",
      repo: "https://github.com/syolikuy-dotcom/panel",
    },
    {
      slug: "archys-music",
      title: "Archys Music",
      summary:
        "Platform streaming musik full-stack (Lunarellys) dengan backend YouTube Music InnerTube, proxy audio range-aware, dan klien Flutter.",
      details:
        "Menggabungkan backend Node.js ESM + Express berkecepatan tinggi dengan aplikasi Flutter (Dart, Kotlin, GLSL) untuk Android & Desktop. Dilengkapi endpoint home, explore, charts, search, lyrics, radio queue, proxy stream range-aware, docs API interaktif, serta sinkronisasi library via Google OAuth 2.0.",
      stack: ["Flutter", "Dart", "Node.js", "Express.js", "InnerTube", "Kotlin"],
      category: "api",
      thumb: "music",
      repo: "https://github.com/syolikuy-dotcom/Archys-Music",
    },
    {
      slug: "nivo-premium",
      title: "Nivo Premium",
      summary:
        "Toko produk digital full-stack satu server dengan katalog, deposit saldo QRIS, checkout instan, panel admin, dan keamanan berlapis.",
      details:
        "Dibangun dengan Next.js 15, TypeScript, MySQL (mysql2), dan React Query. Keamanan mencakup hash Argon2, Google OAuth, 2FA TOTP, Cloudflare Turnstile, audit log, dan rate limiting. Terintegrasi gateway pembayaran QRIS otomatis dan worker latar belakang.",
      stack: ["Next.js 15", "TypeScript", "MySQL", "Argon2", "React Query"],
      category: "web",
      thumb: "store",
      live: "https://premku.nivotech.biz.id",
      repo: "https://github.com/syolikuy-dotcom/Nivo-Premium",
    },
    {
      slug: "wanspace-api",
      title: "Wanspace API",
      summary:
        "Platform REST API gratis tanpa API key dengan 94 endpoint di 10 kategori, terminal playground interaktif, dan monitor status SSE.",
      details:
        "Berjalan serverless di Next.js 14 + TypeScript. Menyediakan playground ala terminal (/playground) dengan autocomplete dan riwayat perintah, dokumentasi interaktif (/docs), pemantauan health check SSE real-time, serta proteksi anti-SSRF, sanitasi error, dan rate limiting bertingkat.",
      stack: ["Next.js 14", "TypeScript", "REST API", "SSE", "Tailwind CSS"],
      category: "api",
      thumb: "api",
      live: "https://api-wanspace-awesome.vercel.app",
      repo: "https://github.com/syolikuy-dotcom/api-wanspace-awesome",
    },
    {
      slug: "repohub",
      title: "RepoHub 2.2",
      summary:
        "Dashboard GitHub & kontrol deployment Vercel di browser: upload folder/ZIP satu commit atomik, code viewer, issues, PR, dan Actions.",
      details:
        "Aplikasi Next.js 15 (App Router) tanpa database dengan sesi token terenkripsi AES-256-GCM dalam httpOnly cookie. Dilengkapi syntax highlighting (highlight.js), Markdown ter-sanitasi (rehype-sanitize), upload folder/ZIP via JSZip dengan deteksi SHA git, serta manajemen repo dan Vercel.",
      stack: ["Next.js 15", "React 19", "GitHub API", "JSZip", "Highlight.js"],
      category: "web",
      thumb: "repo",
      live: "https://repo-hub-psi.vercel.app/",
      repo: "https://github.com/syolikuy-dotcom/RepoHubs",
    },
    {
      slug: "snowychat",
      title: "SnowyChat v2",
      summary:
        "Panel kendali bot AFK Minecraft full-stack satu proses berbasis Next.js 16, Socket.IO real-time, Mineflayer, dan SQL.js.",
      details:
        "Menggabungkan HTTP server Next.js, Socket.IO, dan BotManager Mineflayer dalam satu proses Node.js. Mendukung manajemen multi-sesi bot, penyimpanan sesi SQL.js, kontrol chat dan pergerakan real-time, serta validasi konfigurasi otomatis.",
      stack: ["Next.js 16", "Socket.IO", "Mineflayer", "SQL.js", "Tailwind v4"],
      category: "bot",
      thumb: "bot",
      repo: "https://github.com/syolikuy-dotcom/SnowyChat",
    },
  ] satisfies Project[],
};

export const navLinks = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contacts" },
] as const;
