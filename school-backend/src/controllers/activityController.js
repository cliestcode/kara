const prisma = require("../lib/prisma");
const { validationResult } = require("express-validator");

exports.getAllActivities = async (req, res) => {
  try {
    const where = {};
    const { studentId, category } = req.query;
    if (studentId) where.studentId = studentId;
    if (category) where.category = category;

    // Students see only their own activities
    if (req.user.role === "STUDENT") {
      const student = await prisma.student.findUnique({
        where: { userId: req.user.id },
        select: { id: true },
      });
      if (!student) return res.json({ data: [] });
      where.studentId = student.id;
    }

    // Parents see only their children's activities
    if (req.user.role === "PARENT") {
      const parent = await prisma.parent.findUnique({
        where: { userId: req.user.id },
        include: { children: { select: { id: true } } },
      });
      if (!parent) return res.json({ data: [] });
      where.studentId = { in: parent.children.map((c) => c.id) };
    }

    const activities = await prisma.activity.findMany({
      where,
      include: {
        student: { include: { user: { include: { profile: true } } } },
      },
      orderBy: { startDate: "desc" },
    });
    res.json({ data: activities });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getActivityById = async (req, res) => {
  try {
    const activity = await prisma.activity.findUnique({
      where: { id: req.params.id },
      include: {
        student: { include: { user: { include: { profile: true } } } },
      },
    });
    if (!activity) return res.status(404).json({ error: "Activity not found" });
    res.json(activity);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.createActivity = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const {
      studentId,
      name,
      category,
      description,
      startDate,
      endDate,
      achievement,
    } = req.body;

    const activity = await prisma.activity.create({
      data: {
        studentId,
        name,
        category: category || undefined,
        description: description || undefined,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : undefined,
        achievement: achievement || undefined,
      },
      include: {
        student: { include: { user: { include: { profile: true } } } },
      },
    });
    res.status(201).json(activity);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.updateActivity = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const existing = await prisma.activity.findUnique({
      where: { id: req.params.id },
    });
    if (!existing) return res.status(404).json({ error: "Activity not found" });

    const {
      studentId,
      name,
      category,
      description,
      startDate,
      endDate,
      achievement,
    } = req.body;
    const data = {};
    if (studentId !== undefined) data.studentId = studentId;
    if (name !== undefined) data.name = name;
    if (category !== undefined) data.category = category;
    if (description !== undefined) data.description = description;
    if (startDate !== undefined) data.startDate = new Date(startDate);
    if (endDate !== undefined) data.endDate = new Date(endDate);
    if (achievement !== undefined) data.achievement = achievement;

    const activity = await prisma.activity.update({
      where: { id: req.params.id },
      data,
      include: {
        student: { include: { user: { include: { profile: true } } } },
      },
    });
    res.json(activity);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.deleteActivity = async (req, res) => {
  try {
    await prisma.activity.delete({ where: { id: req.params.id } });
    res.json({ message: "Activity deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};
