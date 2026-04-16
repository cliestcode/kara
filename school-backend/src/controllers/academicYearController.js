// src/controllers/academicYearController.js
const prisma = require("../lib/prisma");
const { validationResult } = require("express-validator");

exports.getAllAcademicYears = async (req, res) => {
  try {
    const years = await prisma.academicYear.findMany({
      orderBy: { startDate: "desc" },
      include: { terms: { orderBy: { startDate: "asc" } } },
    });
    res.json({ data: years });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.createAcademicYear = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const { name, startDate, endDate, isCurrent } = req.body;

    // If setting as current, unset all others
    if (isCurrent) {
      await prisma.academicYear.updateMany({ data: { isCurrent: false } });
    }

    const year = await prisma.academicYear.create({
      data: {
        name,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        isCurrent: isCurrent || false,
      },
    });
    res.status(201).json(year);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.updateAcademicYear = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const { name, startDate, endDate, isCurrent } = req.body;
    const data = {};
    if (name !== undefined) data.name = name;
    if (startDate !== undefined) data.startDate = new Date(startDate);
    if (endDate !== undefined) data.endDate = new Date(endDate);
    if (isCurrent !== undefined) {
      if (isCurrent)
        await prisma.academicYear.updateMany({ data: { isCurrent: false } });
      data.isCurrent = isCurrent;
    }

    const year = await prisma.academicYear.update({
      where: { id: req.params.id },
      data,
      include: { terms: true },
    });
    res.json(year);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.deleteAcademicYear = async (req, res) => {
  try {
    await prisma.academicYear.delete({ where: { id: req.params.id } });
    res.json({ message: "Academic year deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Terms
exports.createTerm = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const { name, academicYearId, startDate, endDate } = req.body;
    const term = await prisma.term.create({
      data: {
        name,
        academicYearId,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      },
      include: { academicYear: true },
    });
    res.status(201).json(term);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.updateTerm = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const { name, startDate, endDate } = req.body;
    const data = {};
    if (name !== undefined) data.name = name;
    if (startDate !== undefined) data.startDate = new Date(startDate);
    if (endDate !== undefined) data.endDate = new Date(endDate);

    const term = await prisma.term.update({
      where: { id: req.params.id },
      data,
    });
    res.json(term);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.deleteTerm = async (req, res) => {
  try {
    await prisma.term.delete({ where: { id: req.params.id } });
    res.json({ message: "Term deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};
