// src/controllers/classController.js
const prisma = require("../lib/prisma");
const { validationResult } = require("express-validator");

exports.getAllClasses = async (req, res) => {
  try {
    const where = {};

    // Teachers only see their own classes
    if (req.user.role === "TEACHER") {
      const teacher = await prisma.teacher.findUnique({
        where: { userId: req.user.id },
        select: { id: true },
      });
      if (!teacher) return res.json({ data: [] });
      where.teacherId = teacher.id;
    }

    const classes = await prisma.class.findMany({
      where,
      include: {
        teacher: { include: { user: { include: { profile: true } } } },
        students: { include: { user: { include: { profile: true } } } },
        _count: { select: { students: true } },
      },
      orderBy: { name: "asc" },
    });
    res.json({ data: classes });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getClassById = async (req, res) => {
  try {
    const cls = await prisma.class.findUnique({
      where: { id: req.params.id },
      include: {
        teacher: { include: { user: { include: { profile: true } } } },
        students: { include: { user: { include: { profile: true } } } },
      },
    });
    if (!cls) return res.status(404).json({ error: "Class not found" });
    res.json(cls);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.createClass = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const { name, section, teacherId } = req.body;
    const cls = await prisma.class.create({
      data: {
        name,
        section: section || undefined,
        teacherId: teacherId || undefined,
      },
      include: {
        teacher: { include: { user: { include: { profile: true } } } },
        students: { include: { user: { include: { profile: true } } } },
        _count: { select: { students: true } },
      },
    });
    res.status(201).json(cls);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.updateClass = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const { name, section, teacherId } = req.body;
    const data = {};
    if (name !== undefined) data.name = name;
    if (section !== undefined) data.section = section || null;
    if (teacherId !== undefined) data.teacherId = teacherId || null;

    const cls = await prisma.class.update({
      where: { id: req.params.id },
      data,
      include: {
        teacher: { include: { user: { include: { profile: true } } } },
        students: { include: { user: { include: { profile: true } } } },
        _count: { select: { students: true } },
      },
    });
    res.json(cls);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.deleteClass = async (req, res) => {
  try {
    await prisma.class.delete({ where: { id: req.params.id } });
    res.json({ message: "Class deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};
