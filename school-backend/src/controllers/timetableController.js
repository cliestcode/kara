// src/controllers/timetableController.js
const prisma = require("../lib/prisma");
const { validationResult } = require("express-validator");

exports.getTimetable = async (req, res) => {
  try {
    const { classId, teacherId, day } = req.query;
    const where = {};
    if (classId) where.classId = classId;
    if (teacherId) where.teacherId = teacherId;
    if (day) where.day = day;

    const timetable = await prisma.timetable.findMany({
      where,
      include: {
        class: true,
        subject: true,
        teacher: { include: { user: { include: { profile: true } } } },
      },
      orderBy: [{ day: "asc" }, { startTime: "asc" }],
    });
    res.json(timetable);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.createTimetableEntry = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const { classId, subjectId, teacherId, day, startTime, endTime, room } =
      req.body;
    const entry = await prisma.timetable.create({
      data: { classId, subjectId, teacherId, day, startTime, endTime, room },
      include: {
        class: true,
        subject: true,
        teacher: { include: { user: { include: { profile: true } } } },
      },
    });
    res.status(201).json(entry);
  } catch (error) {
    if (error.code === "P2002") {
      return res
        .status(409)
        .json({
          error:
            "Time slot conflict: this class already has a session at that time",
        });
    }
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.updateTimetableEntry = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const { classId, subjectId, teacherId, day, startTime, endTime, room } =
      req.body;
    const data = {};
    if (classId !== undefined) data.classId = classId;
    if (subjectId !== undefined) data.subjectId = subjectId;
    if (teacherId !== undefined) data.teacherId = teacherId;
    if (day !== undefined) data.day = day;
    if (startTime !== undefined) data.startTime = startTime;
    if (endTime !== undefined) data.endTime = endTime;
    if (room !== undefined) data.room = room;

    const entry = await prisma.timetable.update({
      where: { id: req.params.id },
      data,
      include: {
        class: true,
        subject: true,
        teacher: { include: { user: { include: { profile: true } } } },
      },
    });
    res.json(entry);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.deleteTimetableEntry = async (req, res) => {
  try {
    await prisma.timetable.delete({ where: { id: req.params.id } });
    res.json({ message: "Timetable entry deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Get timetable for current user's class (student) or assigned classes (teacher)
exports.getMyTimetable = async (req, res) => {
  try {
    let where = {};

    if (req.user.role === "STUDENT") {
      const student = await prisma.student.findUnique({
        where: { userId: req.user.id },
      });
      if (!student?.classId) return res.json([]);
      where.classId = student.classId;
    } else if (req.user.role === "TEACHER") {
      const teacher = await prisma.teacher.findUnique({
        where: { userId: req.user.id },
      });
      if (!teacher) return res.json([]);
      where.teacherId = teacher.id;
    }

    const timetable = await prisma.timetable.findMany({
      where,
      include: {
        class: true,
        subject: true,
        teacher: { include: { user: { include: { profile: true } } } },
      },
      orderBy: [{ day: "asc" }, { startTime: "asc" }],
    });
    res.json(timetable);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};
