const prisma = require("../lib/prisma");
const { validationResult } = require("express-validator");

exports.getAllLessonPlans = async (req, res) => {
  try {
    const where = {};
    const { classId } = req.query;
    if (classId) where.classId = classId;

    // Teachers only see their own lesson plans
    if (req.user.role === "TEACHER") {
      const teacher = await prisma.teacher.findUnique({
        where: { userId: req.user.id },
        select: { id: true },
      });
      if (!teacher) return res.json({ data: [] });
      where.teacherId = teacher.id;
    }

    const plans = await prisma.lessonPlan.findMany({
      where,
      include: {
        teacher: { include: { user: { include: { profile: true } } } },
        class: true,
      },
      orderBy: { date: "desc" },
    });
    res.json({ data: plans });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getLessonPlanById = async (req, res) => {
  try {
    const plan = await prisma.lessonPlan.findUnique({
      where: { id: req.params.id },
      include: {
        teacher: { include: { user: { include: { profile: true } } } },
        class: true,
      },
    });
    if (!plan) return res.status(404).json({ error: "Lesson plan not found" });
    res.json(plan);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.createLessonPlan = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const {
      classId,
      subject,
      title,
      description,
      objectives,
      materials,
      date,
    } = req.body;

    // Get the teacher record for the logged-in user
    const teacher = await prisma.teacher.findUnique({
      where: { userId: req.user.id },
      select: { id: true },
    });
    if (!teacher) {
      return res.status(400).json({ error: "Teacher record not found" });
    }

    const plan = await prisma.lessonPlan.create({
      data: {
        teacherId: teacher.id,
        classId,
        subject,
        title,
        description: description || undefined,
        objectives: objectives || undefined,
        materials: materials || undefined,
        date: new Date(date),
      },
      include: {
        teacher: { include: { user: { include: { profile: true } } } },
        class: true,
      },
    });
    res.status(201).json(plan);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.updateLessonPlan = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const existing = await prisma.lessonPlan.findUnique({
      where: { id: req.params.id },
    });
    if (!existing)
      return res.status(404).json({ error: "Lesson plan not found" });

    const {
      classId,
      subject,
      title,
      description,
      objectives,
      materials,
      date,
    } = req.body;
    const data = {};
    if (classId !== undefined) data.classId = classId;
    if (subject !== undefined) data.subject = subject;
    if (title !== undefined) data.title = title;
    if (description !== undefined) data.description = description;
    if (objectives !== undefined) data.objectives = objectives;
    if (materials !== undefined) data.materials = materials;
    if (date !== undefined) data.date = new Date(date);

    const plan = await prisma.lessonPlan.update({
      where: { id: req.params.id },
      data,
      include: {
        teacher: { include: { user: { include: { profile: true } } } },
        class: true,
      },
    });
    res.json(plan);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.deleteLessonPlan = async (req, res) => {
  try {
    await prisma.lessonPlan.delete({ where: { id: req.params.id } });
    res.json({ message: "Lesson plan deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};
