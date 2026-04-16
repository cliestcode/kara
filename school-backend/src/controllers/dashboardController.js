// src/controllers/dashboardController.js
const prisma = require("../lib/prisma");

exports.getAdminDashboard = async (req, res) => {
  try {
    const [
      totalStudents,
      totalTeachers,
      totalClasses,
      totalParents,
      recentAnnouncements,
      feeStats,
      todayAttendance,
      recentFees,
      topStudents,
    ] = await Promise.all([
      prisma.student.count(),
      prisma.teacher.count(),
      prisma.class.count(),
      prisma.user.count({ where: { role: "PARENT" } }),
      prisma.announcement.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { author: { include: { profile: true } } },
      }),
      prisma.fee.groupBy({
        by: ["status"],
        _sum: { amount: true, paidAmount: true },
        _count: true,
      }),
      prisma.attendance.count({
        where: {
          date: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
            lt: new Date(new Date().setHours(23, 59, 59, 999)),
          },
          status: true,
        },
      }),
      prisma.fee.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          student: { include: { user: { include: { profile: true } } } },
        },
      }),
      prisma.grade.groupBy({
        by: ["studentId"],
        _sum: { marks: true },
        orderBy: { _sum: { marks: "desc" } },
        take: 5,
      }),
    ]);

    // Resolve top student details — single query instead of N+1
    const topStudentIds = topStudents.map((ts) => ts.studentId);
    const topStudentRecords = await prisma.student.findMany({
      where: { id: { in: topStudentIds } },
      include: { user: { include: { profile: true } } },
    });
    const studentMap = Object.fromEntries(
      topStudentRecords.map((s) => [s.id, s]),
    );
    const topStudentDetails = topStudents.map((ts) => {
      const student = studentMap[ts.studentId];
      return {
        name: student?.user?.profile?.fullName || student?.user?.email,
        enrollmentNo: student?.enrollmentNo,
        avatarUrl: student?.user?.profile?.avatarUrl || null,
        totalMarks: ts._sum.marks || 0,
      };
    });

    const totalFees = feeStats.reduce(
      (acc, s) => acc + (s._sum.amount || 0),
      0,
    );
    const collectedFees = feeStats.reduce(
      (acc, s) => acc + (s._sum.paidAmount || 0),
      0,
    );

    res.json({
      stats: {
        totalStudents,
        totalTeachers,
        totalClasses,
        totalParents,
        todayAttendance,
        totalFees,
        collectedFees,
        pendingFees: totalFees - collectedFees,
      },
      recentAnnouncements,
      feeBreakdown: feeStats,
      recentFees,
      topStudents: topStudentDetails,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getTeacherDashboard = async (req, res) => {
  try {
    const teacher = await prisma.teacher.findUnique({
      where: { userId: req.user.id },
      include: {
        classes: {
          include: {
            students: { include: { user: { include: { profile: true } } } },
            _count: { select: { students: true } },
          },
        },
      },
    });

    if (!teacher)
      return res.status(404).json({ error: "Teacher profile not found" });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const classIds = teacher.classes.map((c) => c.id);
    const totalStudents = teacher.classes.reduce(
      (acc, c) => acc + (c._count?.students || 0),
      0,
    );

    const todayAttendance = await prisma.attendance.groupBy({
      by: ["classId", "status"],
      where: {
        classId: { in: classIds },
        date: { gte: today, lt: new Date(today.getTime() + 86400000) },
      },
      _count: true,
    });

    const timetable = await prisma.timetable.findMany({
      where: { teacherId: teacher.id },
      include: {
        subject: true,
        class: true,
      },
      orderBy: [{ day: "asc" }, { startTime: "asc" }],
    });

    const announcements = await prisma.announcement.findMany({
      where: { OR: [{ targetRole: "TEACHER" }, { targetRole: null }] },
      take: 5,
      orderBy: { createdAt: "desc" },
    });

    res.json({
      teacher: {
        id: teacher.id,
        employeeId: teacher.employeeId,
        subject: teacher.subject,
      },
      classes: teacher.classes,
      totalStudents,
      timetable,
      todayAttendance,
      announcements,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getStudentDashboard = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({
      where: { userId: req.user.id },
      include: {
        class: true,
        grades: { orderBy: { createdAt: "desc" }, take: 10 },
        fees: { orderBy: { dueDate: "desc" }, take: 5 },
        attendances: { orderBy: { date: "desc" }, take: 30 },
      },
    });

    if (!student)
      return res.status(404).json({ error: "Student profile not found" });

    const totalAttendance = student.attendances.length;
    const presentDays = student.attendances.filter((a) => a.status).length;
    const attendanceRate =
      totalAttendance > 0
        ? ((presentDays / totalAttendance) * 100).toFixed(1)
        : 0;

    const announcements = await prisma.announcement.findMany({
      where: { OR: [{ targetRole: "STUDENT" }, { targetRole: null }] },
      take: 5,
      orderBy: { createdAt: "desc" },
    });

    const timetable = student.classId
      ? await prisma.timetable.findMany({
          where: { classId: student.classId },
          include: {
            subject: true,
            teacher: { include: { user: { include: { profile: true } } } },
          },
          orderBy: [{ day: "asc" }, { startTime: "asc" }],
        })
      : [];

    res.json({
      student: { id: student.id, enrollmentNo: student.enrollmentNo },
      class: student.class,
      attendanceRate: parseFloat(attendanceRate),
      recentGrades: student.grades,
      pendingFees: student.fees.filter((f) => f.status !== "PAID"),
      announcements,
      timetable,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getParentDashboard = async (req, res) => {
  try {
    const children = await prisma.student.findMany({
      where: { parentId: req.user.id },
      include: {
        user: { include: { profile: true } },
        class: true,
        grades: { orderBy: { createdAt: "desc" }, take: 5 },
        fees: { where: { status: { not: "PAID" } } },
        attendances: { orderBy: { date: "desc" }, take: 30 },
      },
    });

    const childrenData = children.map((child) => {
      const totalAtt = child.attendances.length;
      const present = child.attendances.filter((a) => a.status).length;
      return {
        id: child.id,
        name: child.user.profile?.fullName,
        enrollmentNo: child.enrollmentNo,
        class: child.class,
        attendanceRate:
          totalAtt > 0
            ? parseFloat(((present / totalAtt) * 100).toFixed(1))
            : 0,
        recentGrades: child.grades,
        pendingFees: child.fees,
      };
    });

    const announcements = await prisma.announcement.findMany({
      where: { OR: [{ targetRole: "PARENT" }, { targetRole: null }] },
      take: 5,
      orderBy: { createdAt: "desc" },
    });

    res.json({ children: childrenData, announcements });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};
