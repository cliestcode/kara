const prisma = require("../lib/prisma");
const { validationResult } = require("express-validator");

exports.getAllConducts = async (req, res) => {
  try {
    const where = {};
    const { studentId, type } = req.query;
    if (studentId) where.studentId = studentId;
    if (type) where.type = type;

    // Students see only their own conduct records
    if (req.user.role === "STUDENT") {
      const student = await prisma.student.findUnique({
        where: { userId: req.user.id },
        select: { id: true },
      });
      if (!student) return res.json({ data: [] });
      where.studentId = student.id;
    }

    // Parents see only their children's conduct records
    if (req.user.role === "PARENT") {
      const parent = await prisma.parent.findUnique({
        where: { userId: req.user.id },
        include: { children: { select: { id: true } } },
      });
      if (!parent) return res.json({ data: [] });
      where.studentId = { in: parent.children.map((c) => c.id) };
    }

    const conducts = await prisma.conduct.findMany({
      where,
      include: {
        student: { include: { user: { include: { profile: true } } } },
      },
      orderBy: { date: "desc" },
    });
    res.json({ data: conducts });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getConductById = async (req, res) => {
  try {
    const conduct = await prisma.conduct.findUnique({
      where: { id: req.params.id },
      include: {
        student: { include: { user: { include: { profile: true } } } },
      },
    });
    if (!conduct)
      return res.status(404).json({ error: "Conduct record not found" });
    res.json(conduct);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.createConduct = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const { studentId, type, title, description, date } = req.body;

    const conduct = await prisma.conduct.create({
      data: {
        studentId,
        type,
        title,
        description: description || undefined,
        date: new Date(date),
        recordedBy: req.user.id,
      },
      include: {
        student: { include: { user: { include: { profile: true } } } },
      },
    });
    res.status(201).json(conduct);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.updateConduct = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const existing = await prisma.conduct.findUnique({
      where: { id: req.params.id },
    });
    if (!existing)
      return res.status(404).json({ error: "Conduct record not found" });

    const { studentId, type, title, description, date } = req.body;
    const data = {};
    if (studentId !== undefined) data.studentId = studentId;
    if (type !== undefined) data.type = type;
    if (title !== undefined) data.title = title;
    if (description !== undefined) data.description = description;
    if (date !== undefined) data.date = new Date(date);

    const conduct = await prisma.conduct.update({
      where: { id: req.params.id },
      data,
      include: {
        student: { include: { user: { include: { profile: true } } } },
      },
    });
    res.json(conduct);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.deleteConduct = async (req, res) => {
  try {
    await prisma.conduct.delete({ where: { id: req.params.id } });
    res.json({ message: "Conduct record deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};
