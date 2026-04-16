// src/controllers/searchController.js
const prisma = require("../lib/prisma");

exports.searchAll = async (req, res) => {
  try {
    const q = (req.query.q || "").trim();
    if (!q) return res.json({ results: [] });

    const [students, teachers, classes, subjects, announcements] =
      await Promise.all([
        prisma.student.findMany({
          where: {
            OR: [
              {
                user: {
                  profile: { fullName: { contains: q, mode: "insensitive" } },
                },
              },
              { enrollmentNo: { contains: q, mode: "insensitive" } },
              {
                user: { email: { contains: q, mode: "insensitive" } },
              },
            ],
          },
          include: { user: { include: { profile: true } } },
          take: 5,
        }),

        prisma.teacher.findMany({
          where: {
            OR: [
              {
                user: {
                  profile: { fullName: { contains: q, mode: "insensitive" } },
                },
              },
              { employeeId: { contains: q, mode: "insensitive" } },
              {
                user: { email: { contains: q, mode: "insensitive" } },
              },
            ],
          },
          include: { user: { include: { profile: true } } },
          take: 5,
        }),

        prisma.class.findMany({
          where: { name: { contains: q, mode: "insensitive" } },
          take: 5,
        }),

        prisma.subject.findMany({
          where: {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { code: { contains: q, mode: "insensitive" } },
            ],
          },
          take: 5,
        }),

        prisma.announcement.findMany({
          where: {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { content: { contains: q, mode: "insensitive" } },
            ],
          },
          take: 5,
        }),
      ]);

    const results = [
      ...students.map((s) => ({
        id: `student-${s.id}`,
        title: s.user?.profile?.fullName || s.user?.email || "Student",
        subtitle: `ID: ${s.enrollmentNo}`,
        type: "Student",
        link: `/students`,
      })),
      ...teachers.map((t) => ({
        id: `teacher-${t.id}`,
        title: t.user?.profile?.fullName || t.user?.email || "Teacher",
        subtitle: `EMP: ${t.employeeId}`,
        type: "Teacher",
        link: `/teachers`,
      })),
      ...classes.map((c) => ({
        id: `class-${c.id}`,
        title: c.name,
        subtitle: c.section || "",
        type: "Class",
        link: `/classes`,
      })),
      ...subjects.map((s) => ({
        id: `subject-${s.id}`,
        title: s.name,
        subtitle: s.code || "",
        type: "Subject",
        link: `/subjects`,
      })),
      ...announcements.map((a) => ({
        id: `announcement-${a.id}`,
        title: a.title,
        subtitle: a.content?.slice(0, 60) || "",
        type: "Announcement",
        link: `/announcements`,
      })),
    ];

    res.json({ results });
  } catch (error) {
    console.error("Search error:", error);
    res.status(500).json({ error: "Search failed" });
  }
};
