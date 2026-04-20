const prisma = require("../lib/prisma");
const ALLOWED_SCHOOL_FIELDS = ["name", "address", "phone", "email", "website", "motto"];

exports.getSchool = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "Only admin can access school details" });
    }
    let school = await prisma.school.findUnique({ where: { adminId: req.user.id } });
    if (!school) {
      school = await prisma.school.create({
        data: { name: "", adminId: req.user.id },
      });
    }
    res.setHeader("Cache-Control", "no-store");
    res.json(school);
  } catch (e) {
    console.error("getSchool error:", e);
    res.status(500).json({ error: "Failed to fetch school details" });
  }
};

exports.updateSchool = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "Only admin can update school" });
    }
    const data = {};
    for (const field of ALLOWED_SCHOOL_FIELDS) {
      if (req.body[field] !== undefined) data[field] = req.body[field] || null;
    }
    let school = await prisma.school.findUnique({ where: { adminId: req.user.id } });
    if (!school) {
      school = await prisma.school.create({ data: { ...data, adminId: req.user.id } });
    } else {
      school = await prisma.school.update({ where: { id: school.id }, data });
    }
    res.json(school);
  } catch (e) {
    console.error("updateSchool error:", e);
    res.status(500).json({ error: "Failed to update school details" });
  }
};

exports.uploadLogo = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "Only admin can upload logo" });
    }
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    const school = await prisma.school.findUnique({ where: { adminId: req.user.id } });
    if (!school) return res.status(404).json({ error: "School not found" });
    const updated = await prisma.school.update({
      where: { id: school.id },
      data: { logoUrl: `/uploads/logos/${req.file.filename}` },
    });
    res.json({ logoUrl: updated.logoUrl });
  } catch (e) {
    console.error("uploadLogo error:", e);
    res.status(500).json({ error: "Failed to upload logo" });
  }
};

exports.uploadCoatOfArms = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "Only admin can upload coat of arms" });
    }
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    const school = await prisma.school.findUnique({ where: { adminId: req.user.id } });
    if (!school) return res.status(404).json({ error: "School not found" });
    const updated = await prisma.school.update({
      where: { id: school.id },
      data: { coatOfArmsUrl: `/uploads/logos/${req.file.filename}` },
    });
    res.json({ coatOfArmsUrl: updated.coatOfArmsUrl });
  } catch (e) {
    console.error("uploadCoatOfArms error:", e);
    res.status(500).json({ error: "Failed to upload coat of arms" });
  }
};
