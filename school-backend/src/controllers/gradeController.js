// src/controllers/gradeController.js
const prisma = require("../lib/prisma");
const { validationResult } = require("express-validator");
const { sendGradeNotification } = require("../lib/email");
const { smsGradeNotification } = require("../lib/twilio");

exports.getGrades = async (req, res) => {
  try {
    const { studentId, subject, exam } = req.query;
    const where = {};
    if (studentId) where.studentId = studentId;
    if (subject) where.subject = subject;
    if (exam) where.exam = exam;

    const grades = await prisma.grade.findMany({
      where,
      include: {
        student: { include: { user: { include: { profile: true } } } },
      },
    });
    res.json({ data: grades });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getGradeById = async (req, res) => {
  try {
    const grade = await prisma.grade.findUnique({
      where: { id: req.params.id },
      include: {
        student: { include: { user: { include: { profile: true } } } },
      },
    });
    if (!grade) return res.status(404).json({ error: "Grade not found" });
    res.json(grade);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.createGrade = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const { studentId, subject, exam, marks, maxMarks } = req.body;
    const grade = await prisma.grade.create({
      data: { studentId, subject, exam, marks, maxMarks },
    });

    // Notify parent about new grade
    try {
      const student = await prisma.student.findUnique({
        where: { id: studentId },
        include: {
          user: { include: { profile: true } },
          parent: { include: { profile: true } },
        },
      });
      if (student?.parent) {
        const studentName = student.user.profile?.fullName || "Student";
        if (student.parent.email)
          await sendGradeNotification(student.parent.email, studentName, grade);
        if (student.parent.profile?.phone)
          await smsGradeNotification(
            student.parent.profile.phone,
            studentName,
            grade,
          );
      }
    } catch (notifyErr) {
      console.error("Grade notification failed:", notifyErr.message);
    }

    res.status(201).json(grade);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.updateGrade = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const { subject, exam, marks, maxMarks } = req.body;
    const data = {};
    if (subject !== undefined) data.subject = subject;
    if (exam !== undefined) data.exam = exam;
    if (marks !== undefined) data.marks = marks;
    if (maxMarks !== undefined) data.maxMarks = maxMarks;

    const grade = await prisma.grade.update({
      where: { id: req.params.id },
      data,
    });
    res.json(grade);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.deleteGrade = async (req, res) => {
  try {
    await prisma.grade.delete({ where: { id: req.params.id } });
    res.json({ message: "Grade deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};
