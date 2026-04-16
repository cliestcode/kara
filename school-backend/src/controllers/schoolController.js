// Upload school logo
exports.uploadLogo = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "Only admin can upload logo" });
    }
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }
    let school = await prisma.school.findUnique({
      where: { adminId: req.user.id },
    });
    if (!school) {
      return res.status(404).json({ error: "School not found" });
    }
    school = await prisma.school.update({
      where: { id: school.id },
      data: { logoUrl: `/uploads/logos/${req.file.filename}` },
    });
    res.json({ logoUrl: school.logoUrl });
  } catch (e) {
    console.error("uploadLogo error:", e);
    res.status(500).json({ error: "Failed to upload logo" });
  }
};

// Upload coat of arms (store as coatOfArmsUrl)
exports.uploadCoatOfArms = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "ADMIN") {
      return res
        .status(403)
        .json({ error: "Only admin can upload coat of arms" });
    }
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }
    let school = await prisma.school.findUnique({
      where: { adminId: req.user.id },
    });
    if (!school) {
      return res.status(404).json({ error: "School not found" });
    }
    // If coatOfArmsUrl field doesn't exist, add it to the schema
    school = await prisma.school.update({
      where: { id: school.id },
      data: { coatOfArmsUrl: `/uploads/logos/${req.file.filename}` },
    });
    res.json({ coatOfArmsUrl: school.coatOfArmsUrl });
  } catch (e) {
    console.error("uploadCoatOfArms error:", e);
    res.status(500).json({ error: "Failed to upload coat of arms" });
  }
};
const prisma = require("../lib/prisma");

exports.getSchool = async (req, res) => {
  try {
    console.log("[getSchool] req.user:", req.user);
    if (!req.user || req.user.role !== "ADMIN") {
      return res
        .status(403)
        .json({ error: "Only admin can access school details" });
    }
    // Find the school for this admin
    let school = await prisma.school.findUnique({
      where: { adminId: req.user.id },
    });
    console.log("[getSchool] school found:", school);
    if (!school) {
      // Create a new school for this admin if not exists
      school = await prisma.school.create({
        data: {
          name: "",
          address: "",
          phone: "",
          email: "",
          website: "",
          motto: "",
          adminId: req.user.id,
        },
      });
      console.log("[getSchool] school created:", school);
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
    const data = req.body;
    let school = await prisma.school.findUnique({
      where: { adminId: req.user.id },
    });
    if (!school) {
      // Create a new school for this admin if not exists
      school = await prisma.school.create({
        data: {
          ...data,
          adminId: req.user.id,
        },
      });
    } else {
      school = await prisma.school.update({ where: { id: school.id }, data });
    }
    res.json(school);
  } catch (e) {
    console.error("updateSchool error:", e);
    res.status(500).json({ error: "Failed to update school details" });
  }
};
