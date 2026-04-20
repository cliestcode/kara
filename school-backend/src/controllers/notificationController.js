const prisma = require("../lib/prisma");

// Returns notifications derived from real data based on the user's role.
// No separate Notification model — we surface announcements + role-specific alerts.
exports.getNotifications = async (req, res) => {
  try {
    const { id: userId, role } = req.user;
    const items = [];

    // Recent announcements targeting this role or everyone
    const announcements = await prisma.announcement.findMany({
      where: {
        OR: [{ targetRole: null }, { targetRole: role }],
      },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { author: { include: { profile: true } } },
    });

    for (const a of announcements) {
      items.push({
        id: `ann-${a.id}`,
        title: a.title,
        body: a.content?.slice(0, 100) || "",
        type: "announcement",
        link: "/announcements",
        createdAt: a.createdAt,
      });
    }

    // Role-specific extras
    if (role === "ADMIN") {
      const overdueCount = await prisma.fee.count({ where: { status: "OVERDUE" } });
      if (overdueCount > 0) {
        items.push({
          id: "fee-overdue",
          title: `${overdueCount} overdue fee${overdueCount > 1 ? "s" : ""}`,
          body: "Some students have overdue fee payments.",
          type: "alert",
          link: "/fees",
          createdAt: new Date(),
        });
      }
    }

    if (role === "STUDENT") {
      const student = await prisma.student.findUnique({ where: { userId } });
      if (student) {
        const overdue = await prisma.fee.findMany({
          where: { studentId: student.id, status: { in: ["UNPAID", "OVERDUE"] } },
          orderBy: { dueDate: "asc" },
          take: 3,
        });
        for (const f of overdue) {
          items.push({
            id: `fee-${f.id}`,
            title: `Fee due: ${f.description}`,
            body: `ZMW ${f.amount - f.paidAmount} outstanding`,
            type: "alert",
            link: "/fees",
            createdAt: f.dueDate,
          });
        }
      }
    }

    if (role === "PARENT") {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { children: { include: { fees: true } } },
      });
      for (const child of user?.children || []) {
        const overdue = child.fees.filter((f) =>
          ["UNPAID", "OVERDUE"].includes(f.status),
        );
        if (overdue.length > 0) {
          items.push({
            id: `fee-child-${child.id}`,
            title: `${overdue.length} unpaid fee${overdue.length > 1 ? "s" : ""} for your child`,
            body: "Log in to view fee details.",
            type: "alert",
            link: "/fees",
            createdAt: new Date(),
          });
        }
      }
    }

    // Sort by date descending, cap at 10
    items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({ items: items.slice(0, 10), total: items.length });
  } catch (err) {
    console.error("getNotifications error:", err);
    res.status(500).json({ error: "Failed to load notifications" });
  }
};
