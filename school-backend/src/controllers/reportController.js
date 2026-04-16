// src/controllers/reportController.js
const prisma = require("../lib/prisma");

// Attendance report for a class over a date range
exports.attendanceReport = async (req, res) => {
  try {
    const { classId, startDate, endDate } = req.query;
    if (!classId || !startDate || !endDate) {
      return res
        .status(400)
        .json({ error: "classId, startDate, and endDate are required" });
    }

    const students = await prisma.student.findMany({
      where: { classId },
      include: {
        user: { include: { profile: true } },
        attendances: {
          where: {
            classId,
            date: { gte: new Date(startDate), lte: new Date(endDate) },
          },
        },
      },
    });

    const report = students.map((s) => {
      const total = s.attendances.length;
      const present = s.attendances.filter((a) => a.status).length;
      return {
        studentId: s.id,
        enrollmentNo: s.enrollmentNo,
        name: s.user.profile?.fullName,
        totalDays: total,
        presentDays: present,
        absentDays: total - present,
        attendanceRate:
          total > 0 ? parseFloat(((present / total) * 100).toFixed(1)) : 0,
      };
    });

    // Class average
    const totalRates = report.reduce((a, r) => a + r.attendanceRate, 0);
    const classAverage =
      report.length > 0
        ? parseFloat((totalRates / report.length).toFixed(1))
        : 0;

    res.json({ classAverage, students: report });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Grade report for a student or class
exports.gradeReport = async (req, res) => {
  try {
    const { studentId, classId, exam, subject } = req.query;

    if (studentId) {
      // Individual student report with GPA
      const grades = await prisma.grade.findMany({
        where: {
          studentId,
          ...(exam && { exam }),
          ...(subject && { subject }),
        },
        orderBy: [{ exam: "asc" }, { subject: "asc" }],
      });

      const totalMarks = grades.reduce((a, g) => a + g.marks, 0);
      const totalMaxMarks = grades.reduce((a, g) => a + g.maxMarks, 0);
      const percentage =
        totalMaxMarks > 0
          ? parseFloat(((totalMarks / totalMaxMarks) * 100).toFixed(1))
          : 0;
      const gpa = parseFloat((percentage / 20).toFixed(2)); // Simple 5.0 scale

      const bySubject = {};
      for (const g of grades) {
        if (!bySubject[g.subject]) bySubject[g.subject] = [];
        bySubject[g.subject].push(g);
      }

      res.json({
        studentId,
        totalMarks,
        totalMaxMarks,
        percentage,
        gpa,
        grades,
        bySubject,
      });
    } else if (classId) {
      // Class-wide grade summary
      const students = await prisma.student.findMany({
        where: { classId },
        include: {
          user: { include: { profile: true } },
          grades: {
            where: { ...(exam && { exam }), ...(subject && { subject }) },
          },
        },
      });

      const report = students.map((s) => {
        const total = s.grades.reduce((a, g) => a + g.marks, 0);
        const max = s.grades.reduce((a, g) => a + g.maxMarks, 0);
        const pct = max > 0 ? parseFloat(((total / max) * 100).toFixed(1)) : 0;
        return {
          studentId: s.id,
          name: s.user.profile?.fullName,
          enrollmentNo: s.enrollmentNo,
          totalMarks: total,
          totalMaxMarks: max,
          percentage: pct,
          gpa: parseFloat((pct / 20).toFixed(2)),
        };
      });

      report.sort((a, b) => b.percentage - a.percentage); // Rank by percentage

      const classAvg =
        report.length > 0
          ? parseFloat(
              (
                report.reduce((a, r) => a + r.percentage, 0) / report.length
              ).toFixed(1),
            )
          : 0;

      res.json({ classAverage: classAvg, students: report });
    } else {
      return res.status(400).json({ error: "Provide studentId or classId" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Fee collection report
exports.feeReport = async (req, res) => {
  try {
    const { termId } = req.query;
    const where = termId ? { termId } : {};

    const [summary, overdueStudents] = await Promise.all([
      prisma.fee.groupBy({
        by: ["status"],
        where,
        _sum: { amount: true, paidAmount: true },
        _count: true,
      }),
      prisma.fee.findMany({
        where: {
          ...where,
          status: { in: ["UNPAID", "OVERDUE"] },
          dueDate: { lt: new Date() },
        },
        include: {
          student: { include: { user: { include: { profile: true } } } },
        },
        orderBy: { dueDate: "asc" },
      }),
    ]);

    const totalAmount = summary.reduce((a, s) => a + (s._sum.amount || 0), 0);
    const totalCollected = summary.reduce(
      (a, s) => a + (s._sum.paidAmount || 0),
      0,
    );

    res.json({
      totalAmount,
      totalCollected,
      outstanding: totalAmount - totalCollected,
      collectionRate:
        totalAmount > 0
          ? parseFloat(((totalCollected / totalAmount) * 100).toFixed(1))
          : 0,
      breakdown: summary,
      overdueStudents,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};
