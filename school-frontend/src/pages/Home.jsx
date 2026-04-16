// src/pages/Home.jsx
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  GraduationCap,
  BookOpen,
  Calendar,
  ClipboardCheck,
  FileText,
  DollarSign,
  Megaphone,
  Mail,
  BarChart3,
  Shield,
  ArrowRight,
  CheckCircle,
  Star,
  ChevronRight,
  Trophy,
  Heart,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Student Management",
    desc: "Complete student profiles with enrollment tracking, parent linking, and academic history all in one place.",
    color: "from-blue-500 to-indigo-600",
  },
  {
    icon: GraduationCap,
    title: "Teacher Portal",
    desc: "Teachers manage classes, create lesson plans, record grades, and track attendance effortlessly.",
    color: "from-emerald-500 to-teal-600",
  },
  {
    icon: BookOpen,
    title: "Lesson Plans",
    desc: "Create detailed lesson plans with objectives, materials, and schedules tied to classes and subjects.",
    color: "from-violet-500 to-purple-600",
  },
  {
    icon: ClipboardCheck,
    title: "Attendance Tracking",
    desc: "Mark and monitor daily attendance with real-time present/absent status for every student.",
    color: "from-orange-500 to-amber-600",
  },
  {
    icon: FileText,
    title: "Grades & Reports",
    desc: "Record exam scores, generate report cards, and identify top performers automatically.",
    color: "from-pink-500 to-rose-600",
  },
  {
    icon: DollarSign,
    title: "Fee Management",
    desc: "Track tuition payments, outstanding balances, and generate fee receipts with ease.",
    color: "from-cyan-500 to-blue-600",
  },
  {
    icon: Shield,
    title: "Student Conduct",
    desc: "Record positive, negative, and neutral behavioral incidents to build a complete conduct profile.",
    color: "from-red-500 to-orange-600",
  },
  {
    icon: Trophy,
    title: "Extracurricular Activities",
    desc: "Track sports, clubs, arts, and other activities with achievements and participation records.",
    color: "from-yellow-500 to-orange-500",
  },
  {
    icon: Megaphone,
    title: "Announcements",
    desc: "Broadcast important notices to the entire school community with targeted announcements.",
    color: "from-indigo-500 to-blue-600",
  },
  {
    icon: Mail,
    title: "Messaging System",
    desc: "Secure internal messaging between administrators, teachers, students, and parents.",
    color: "from-teal-500 to-green-600",
  },
  {
    icon: Calendar,
    title: "Timetable & Scheduling",
    desc: "Build class schedules, manage academic years, and plan the entire school calendar.",
    color: "from-purple-500 to-violet-600",
  },
  {
    icon: BarChart3,
    title: "Analytics & Reports",
    desc: "Powerful dashboards with enrollment trends, financial summaries, and performance analytics.",
    color: "from-slate-500 to-gray-700",
  },
];

const stats = [
  { value: "4", label: "User Roles" },
  { value: "15+", label: "Core Modules" },
  { value: "100%", label: "Role-Based Access" },
  { value: "24/7", label: "Cloud Access" },
];

export default function Home() {
  const [mobileMenu, setMobileMenu] = useState(false);

  return (
    <div className="min-h-screen bg-white font-[Montserrat]">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <img
              src="/src/assets/Karalogo.png"
              alt="Kara"
              className="h-7 sm:h-8"
            />
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <a
              href="#features"
              className="text-sm text-gray-600 hover:text-[#0E0648] transition-colors"
            >
              Features
            </a>
            <a
              href="#roles"
              className="text-sm text-gray-600 hover:text-[#0E0648] transition-colors"
            >
              Who It's For
            </a>
            <a
              href="#why"
              className="text-sm text-gray-600 hover:text-[#0E0648] transition-colors"
            >
              Why Kara
            </a>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/login"
              className="hidden sm:inline text-sm font-medium text-[#0E0648] hover:text-[#E89500] transition-colors px-4 py-2"
            >
              Sign In
            </Link>
            <Link
              to="/login"
              className="text-sm font-medium bg-[#E89500] text-white px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl hover:bg-[#d08600] transition-colors shadow-lg shadow-[#E89500]/20"
            >
              Get Started
            </Link>
            <button
              onClick={() => setMobileMenu(!mobileMenu)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            >
              <svg
                className="w-5 h-5 text-gray-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d={
                    mobileMenu
                      ? "M6 18L18 6M6 6l12 12"
                      : "M4 6h16M4 12h16M4 18h16"
                  }
                />
              </svg>
            </button>
          </div>
        </div>
        {/* Mobile menu dropdown */}
        {mobileMenu && (
          <div className="md:hidden bg-white border-t border-gray-100 px-4 py-3 space-y-2">
            <a
              href="#features"
              onClick={() => setMobileMenu(false)}
              className="block py-2 text-sm text-gray-600 hover:text-[#0E0648]"
            >
              Features
            </a>
            <a
              href="#roles"
              onClick={() => setMobileMenu(false)}
              className="block py-2 text-sm text-gray-600 hover:text-[#0E0648]"
            >
              Who It's For
            </a>
            <a
              href="#why"
              onClick={() => setMobileMenu(false)}
              className="block py-2 text-sm text-gray-600 hover:text-[#0E0648]"
            >
              Why Kara
            </a>
            <Link
              to="/login"
              className="block py-2 text-sm font-medium text-[#E89500]"
            >
              Sign In
            </Link>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative pt-24 sm:pt-32 pb-12 sm:pb-20 overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 bg-linear-to-br from-[#0E0648]/3 via-transparent to-[#E89500]/3" />
        <div className="absolute top-20 right-0 w-125 h-125 bg-[#E89500]/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-100 h-100 bg-[#0E0648]/5 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-20">
            {/* Left content */}
            <div className="flex-1 text-center lg:text-left">
              {/* <div className="inline-flex items-center gap-2 bg-[#E89500]/10 text-[#E89500] text-xs font-semibold px-4 py-1.5 rounded-full mb-6">
                <Zap size={14} />
                Modern School Management
              </div> */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-[#0E0648] leading-tight tracking-tight">
                Run Your School{" "}
                <span className="relative">
                  <span className="bg-linear-to-r from-[#E89500] to-[#f0a520] bg-clip-text text-transparent">
                    Smarter
                  </span>
                  <svg
                    className="absolute -bottom-2 left-0 w-full"
                    viewBox="0 0 200 12"
                    fill="none"
                  >
                    <path
                      d="M2 8C40 2 80 2 100 6C120 10 160 4 198 8"
                      stroke="#E89500"
                      strokeWidth="3"
                      strokeLinecap="round"
                      opacity="0.3"
                    />
                  </svg>
                </span>
              </h1>
              <p className="mt-6 text-lg text-gray-500 leading-relaxed max-w-xl mx-auto lg:mx-0">
                Kara SMS is a complete school management platform that unifies
                student records, academics, finance, and communication into one
                beautiful, easy-to-use system.
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-4 mt-10 justify-center lg:justify-start">
                <Link
                  to="/login"
                  className="flex items-center gap-2 bg-[#E89500] text-white px-8 py-3.5 rounded-2xl font-semibold text-sm hover:bg-[#d08600] transition-all shadow-xl shadow-[#E89500]/25 hover:shadow-2xl hover:shadow-[#E89500]/30 hover:-translate-y-0.5"
                >
                  Start Managing Now
                  <ArrowRight size={18} />
                </Link>
                <a
                  href="#features"
                  className="flex items-center gap-2 text-[#0E0648] px-8 py-3.5 rounded-2xl font-semibold text-sm border-2 border-[#0E0648]/10 hover:border-[#0E0648]/30 transition-all hover:-translate-y-0.5"
                >
                  Explore Features
                </a>
              </div>

              {/* Trust badges */}
              <div className="flex items-center gap-4 sm:gap-6 mt-8 sm:mt-12 justify-center lg:justify-start">
                {stats.map((s, i) => (
                  <div key={i} className="text-center">
                    <p className="text-xl sm:text-2xl font-bold text-[#0E0648]">
                      {s.value}
                    </p>
                    <p className="text-[10px] text-gray-400 uppercase tracking-wider mt-0.5">
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right image */}
            <div className="flex-1 relative">
              <div className="relative">
                <div className="absolute -inset-4 bg-linear-to-br from-[#E89500]/20 to-[#0E0648]/20 rounded-3xl blur-2xl" />
                <img
                  src="/src/assets/pexels-elvis-mkera-2581740-14909652.jpg"
                  alt="Students in school"
                  className="relative w-full max-w-lg mx-auto rounded-3xl shadow-2xl object-cover aspect-4/3"
                />
                {/* Floating card */}
                <div className="absolute -bottom-6 -left-2 sm:-left-6 bg-white rounded-2xl shadow-xl p-3 sm:p-4 items-center gap-3 animate-bounce-slow hidden sm:flex">
                  <div className="w-12 h-12 bg-linear-to-br from-[#E89500] to-[#f0a520] rounded-xl flex items-center justify-center">
                    <GraduationCap className="text-white" size={22} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0E0648]">
                      All-in-One
                    </p>
                    <p className="text-xs text-gray-400">
                      Students, Staff & Parents
                    </p>
                  </div>
                </div>
                {/* Floating card right */}
                <div className="absolute -top-4 -right-2 sm:-right-4 bg-white rounded-2xl shadow-xl p-3 items-center gap-2 hidden sm:flex">
                  <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center">
                    <CheckCircle className="text-green-600" size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-700">
                      Attendance Marked
                    </p>
                    <p className="text-[10px] text-gray-400">Just now</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-14 sm:py-24 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            {/* <div className="inline-flex items-center gap-2 bg-[#0E0648]/5 text-[#0E0648] text-xs font-semibold px-4 py-1.5 rounded-full mb-4">
              <Star size={14} />
              Comprehensive Features
            </div> */}
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0E0648]">
              Everything Your School Needs
            </h2>
            <p className="mt-4 text-gray-500 max-w-2xl mx-auto">
              From enrollment to graduation, Kara manages every aspect of your
              institution with powerful, easy-to-use tools.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  className="group bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl border border-gray-100 hover:border-transparent transition-all duration-300 hover:-translate-y-1"
                >
                  <div
                    className={`w-12 h-12 rounded-xl bg-linear-to-br ${f.color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}
                  >
                    <Icon className="text-white" size={22} />
                  </div>
                  <h3 className="font-bold text-[#0E0648] mb-2">{f.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    {f.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Who It's For */}
      <section id="roles" className="py-14 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0E0648]">
              Built for Everyone
            </h2>
            <p className="mt-4 text-gray-500 max-w-xl mx-auto">
              Four tailored portals, each designed for the unique needs of every
              user in your school.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {[
              {
                role: "Admin",
                desc: "Full control over the platform — manage users, configure academics, view reports, and oversee every module.",
                icon: Shield,
                gradient: "from-[#0E0648] to-[#1a0a6e]",
                items: [
                  "User management",
                  "Financial overview",
                  "System reports",
                  "Full configuration",
                ],
              },
              {
                role: "Teacher",
                desc: "Manage your classes, take attendance, create lesson plans, grade students, and communicate with parents.",
                icon: GraduationCap,
                gradient: "from-emerald-600 to-teal-700",
                items: [
                  "My classes",
                  "Lesson planning",
                  "Grade entry",
                  "Attendance",
                ],
              },
              {
                role: "Student",
                desc: "View your schedules, check grades, see conduct records, and stay updated with school announcements.",
                icon: BookOpen,
                gradient: "from-[#E89500] to-[#d08600]",
                items: [
                  "My grades",
                  "Timetable",
                  "Conduct records",
                  "Activities",
                ],
              },
              {
                role: "Parent",
                desc: "Monitor your child's academic progress, attendance, fees, conduct, and communicate with teachers.",
                icon: Heart,
                gradient: "from-pink-600 to-rose-700",
                items: [
                  "Child progress",
                  "Fee tracking",
                  "Conduct reports",
                  "Messaging",
                ],
              },
            ].map((r, i) => {
              const Icon = r.icon;
              return (
                <div
                  key={i}
                  className="group relative bg-white rounded-3xl border border-gray-100 overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
                >
                  <div className={`bg-linear-to-br ${r.gradient} p-6 pb-8`}>
                    <Icon className="text-white/80 mb-3" size={28} />
                    <h3 className="text-xl font-bold text-white">{r.role}</h3>
                    <p className="text-white/60 text-sm mt-1 leading-relaxed">
                      {r.desc}
                    </p>
                  </div>
                  <div className="p-6 -mt-3">
                    <div className="bg-gray-50 rounded-xl p-4 space-y-2.5">
                      {r.items.map((item, j) => (
                        <div key={j} className="flex items-center gap-2.5">
                          <CheckCircle
                            size={15}
                            className="text-green-500 shrink-0"
                          />
                          <span className="text-sm text-gray-600">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Image + Why Section */}
      <section
        id="why"
        className="py-14 sm:py-24 bg-[#0E0648] relative overflow-hidden"
      >
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#E89500]/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
            <div className="flex-1 w-full">
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <img
                  src="/src/assets/pexels-mikhail-nilov-9159042.jpg"
                  alt="Classroom"
                  className="rounded-2xl object-cover h-36 sm:h-52 w-full shadow-2xl"
                />
                <img
                  src="/src/assets/pexels-timur-weber-9127683.jpg"
                  alt="Students learning"
                  className="rounded-2xl object-cover h-36 sm:h-52 w-full shadow-2xl mt-4 sm:mt-8"
                />
              </div>
            </div>
            <div className="flex-1">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
                Why Schools Choose <span className="text-[#E89500]">Kara</span>
              </h2>
              <p className="mt-4 text-white/50 leading-relaxed">
                Built specifically for schools that want a modern, intuitive way
                to handle operations without the complexity of enterprise
                software.
              </p>
              <div className="mt-10 space-y-5">
                {[
                  {
                    title: "Role-Based Access Control",
                    desc: "Every user sees only what they need. Admins, teachers, students, and parents each get a tailored experience.",
                  },
                  {
                    title: "Real-Time Dashboard",
                    desc: "Instant visibility into attendance, top performers, fee collection, and recent announcements.",
                  },
                  {
                    title: "Parent-School Connection",
                    desc: "Parents are automatically linked to students with instant access to grades, conduct, and communication.",
                  },
                  {
                    title: "Beautiful & Intuitive",
                    desc: "Clean, modern interface that requires no training. If you can use a phone, you can use Kara.",
                  },
                ].map((item, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="w-8 h-8 bg-[#E89500]/20 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                      <ChevronRight className="text-[#E89500]" size={16} />
                    </div>
                    <div>
                      <h4 className="text-white font-semibold">{item.title}</h4>
                      <p className="text-white/40 text-sm mt-0.5 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-14 sm:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <div className="bg-linear-to-br from-[#0E0648] to-[#150a5e] rounded-2xl sm:rounded-3xl p-8 sm:p-12 md:p-16 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#E89500]/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-3xl" />
            <div className="relative">
              {/* <img
                src="/src/assets/karalogoWhite.png"
                alt="Kara"
                className="h-10 mx-auto mb-6"
              /> */}
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
                Ready to Transform Your School?
              </h2>
              <p className="mt-4 text-white/50 max-w-lg mx-auto">
                Join institutions that trust Kara to streamline operations and
                focus on what matters most — educating students.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-2 bg-[#E89500] text-white px-8 py-3.5 rounded-2xl font-semibold text-sm hover:bg-[#d08600] transition-all shadow-xl shadow-[#E89500]/25 hover:-translate-y-0.5"
                >
                  Get Started Free
                  <ArrowRight size={18} />
                </Link>
                <a
                  href="#features"
                  className="inline-flex items-center justify-center gap-2 text-white px-8 py-3.5 rounded-2xl font-semibold text-sm border border-white/20 hover:bg-white/10 transition-all"
                >
                  Learn More
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img src="/src/assets/karalogo.png" alt="Kara" className="h-7" />
              {/* <span className="text-sm text-gray-400">
                School Management System
              </span> */}
            </div>
            <div className="flex items-center gap-6">
              <a
                href="#features"
                className="text-sm text-gray-400 hover:text-[#0E0648] transition-colors"
              >
                Features
              </a>
              <a
                href="#roles"
                className="text-sm text-gray-400 hover:text-[#0E0648] transition-colors"
              >
                Roles
              </a>
              <Link
                to="/login"
                className="text-sm text-gray-400 hover:text-[#0E0648] transition-colors"
              >
                Sign In
              </Link>
            </div>
            <p className="text-xs text-gray-300">
              © {new Date().getFullYear()} Kara SMS. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
