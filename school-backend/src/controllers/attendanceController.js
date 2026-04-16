// src/controllers/attendanceController.js
const prisma = require("../lib/prisma");
const { validationResult } = require("express-validator");
const { sendAttendanceAlert } = require("../lib/email");
const { smsAttendanceAlert } = require("../lib/twilio");

exports.getAttendance = async (req, res) => {
  try {
    const { classId, studentId, date } = req.query;
    const where = {};
    if (classId) where.classId = classId;
    if (studentId) where.studentId = studentId;
    if (date) {
      const parsed = new Date(date);
      if (isNaN(parsed.getTime())) {
        return res.status(400).json({ error: "Invalid date format" });
      }
      where.date = parsed;
    }

    const records = await prisma.attendance.findMany({
      where,
      include: {
        student: { include: { user: { include: { profile: true } } } },
        class: true,
      },
    });
    res.json({ data: records });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.markAttendance = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const { studentId, classId, date, status } = req.body;

    const record = await prisma.attendance.upsert({
      where: {
        studentId_classId_date: { studentId, classId, date: new Date(date) },
      },
      update: { status },
      create: { studentId, classId, date: new Date(date), status },
    });
    res.status(201).json(record);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.bulkMarkAttendance = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const { classId, date, records } = req.body;
    // records: [{ studentId, status }]

    const results = await Promise.all(
      records.map((r) =>
        prisma.attendance.upsert({
          where: {
            studentId_classId_date: {
              studentId: r.studentId,
              classId,
              date: new Date(date),
            },
          },
          update: { status: r.status },
          create: {
            studentId: r.studentId,
            classId,
            date: new Date(date),
            status: r.status,
          },
        }),
      ),
    );

    // Notify parents of absent students
    try {
      const absentIds = records
        .filter((r) => !r.status)
        .map((r) => r.studentId);
      if (absentIds.length > 0) {
        const absentStudents = await prisma.student.findMany({
          where: { id: { in: absentIds } },
          include: {
            user: { include: { profile: true } },
            parent: { include: { profile: true } },
            class: true,
          },
        });
        await Promise.allSettled(
          absentStudents.flatMap((s) => {
            const name = s.user.profile?.fullName || "Student";
            const cls = s.class?.name || "N/A";
            const tasks = [];
            if (s.parent?.email)
              tasks.push(
                sendAttendanceAlert(s.parent.email, name, cls, date, false),
              );
            if (s.parent?.profile?.phone)
              tasks.push(
                smsAttendanceAlert(s.parent.profile.phone, name, cls, date),
              );
            return tasks;
          }),
        );
      }
    } catch (notifyErr) {
      console.error("Attendance notification failed:", notifyErr.message);
    }

    res.status(201).json(results);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.deleteAttendance = async (req, res) => {
  try {
    await prisma.attendance.delete({ where: { id: req.params.id } });
    res.json({ message: "Attendance record deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};
