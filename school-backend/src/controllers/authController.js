// src/controllers/authController.js
const prisma = require("../lib/prisma");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");
const { sendWelcomeEmail } = require("../lib/email");
const { smsWelcome } = require("../lib/twilio");

exports.register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const {
      email,
      password,
      fullName,
      phone,
      secretKey,
      schoolName,
      schoolAddress,
      schoolPhone,
      schoolEmail,
      schoolWebsite,
      schoolMotto,
    } = req.body;

    // Only admins can register, verified by secret key
    if (!secretKey || secretKey !== process.env.ADMIN_SECRET_KEY) {
      return res.status(401).json({ error: "Invalid secret key" });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: "Email already in use" });
    }

    if (!schoolName) {
      return res.status(400).json({ error: "School name is required" });
    }

    const hashed = await bcrypt.hash(password, 10);
    const logoUrl = req.file ? `/uploads/logos/${req.file.filename}` : null;

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          password: hashed,
          role: "ADMIN",
          profile: {
            create: { fullName, phone },
          },
        },
      });

      const school = await tx.school.create({
        data: {
          name: schoolName,
          address: schoolAddress || null,
          phone: schoolPhone || null,
          email: schoolEmail || null,
          website: schoolWebsite || null,
          motto: schoolMotto || null,
          logoUrl,
          adminId: user.id,
        },
      });

      // Link user to school
      await tx.user.update({
        where: { id: user.id },
        data: { schoolId: school.id },
      });

      return { user, school };
    });

    const token = jwt.sign(
      { id: result.user.id, role: result.user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    const fullUser = await prisma.user.findUnique({
      where: { id: result.user.id },
      include: { profile: true },
    });

    res.status(201).json({
      token,
      user: {
        id: fullUser.id,
        email: fullUser.email,
        role: fullUser.role,
        profile: fullUser.profile,
      },
      school: result.school,
    });

    // Send welcome notifications (fire-and-forget, after response)
    try {
      await sendWelcomeEmail(email, fullName, "ADMIN");
      if (phone) await smsWelcome(phone, fullName, "ADMIN");
    } catch (notifyErr) {
      console.error("Welcome notification failed:", notifyErr.message);
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { email, password, secretKey, employeeId } = req.body;

    const user = await prisma.user.findUnique({
      where: { email },
      include: { profile: true, teacher: true },
    });

    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Admin requires secret key
    if (user.role === "ADMIN") {
      if (!secretKey || secretKey !== process.env.ADMIN_SECRET_KEY) {
        return res.status(401).json({ error: "Invalid secret key" });
      }
    }

    // Teacher requires employee ID
    if (user.role === "TEACHER") {
      if (!user.teacher || user.teacher.employeeId !== employeeId) {
        return res.status(401).json({ error: "Invalid employee ID" });
      }
    }

    // Students and parents must use their own login endpoints
    if (user.role === "STUDENT") {
      return res
        .status(403)
        .json({ error: "Students must use the Student login" });
    }
    if (user.role === "PARENT") {
      return res
        .status(403)
        .json({ error: "Parents must use the Parent login" });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      },
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        profile: user.profile,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.me = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        profile: true,
        teacher: { select: { id: true, employeeId: true } },
        student: { select: { id: true, enrollmentNo: true, classId: true } },
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      id: user.id,
      email: user.email,
      role: user.role,
      profile: user.profile,
      teacher: user.teacher,
      student: user.student,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Student login with full name + enrollment number
exports.studentLogin = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { fullName, enrollmentNo } = req.body;

    const student = await prisma.student.findUnique({
      where: { enrollmentNo },
      include: {
        user: { include: { profile: true } },
      },
    });

    if (!student) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Verify the full name matches (case-insensitive)
    if (
      student.user.profile?.fullName?.toLowerCase() !==
      fullName.trim().toLowerCase()
    ) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: student.user.id, role: student.user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    res.json({
      token,
      user: {
        id: student.user.id,
        email: student.user.email,
        role: student.user.role,
        profile: student.user.profile,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Parent login with full name + child's enrollment number
exports.parentLogin = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { fullName, enrollmentNo } = req.body;

    // Find student by enrollment number, include parent
    const student = await prisma.student.findUnique({
      where: { enrollmentNo },
      include: {
        parent: { include: { profile: true } },
      },
    });

    if (!student || !student.parent) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Verify the parent's full name matches (case-insensitive)
    if (
      student.parent.profile?.fullName?.toLowerCase() !==
      fullName.trim().toLowerCase()
    ) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: student.parent.id, role: student.parent.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    res.json({
      token,
      user: {
        id: student.parent.id,
        email: student.parent.email,
        role: student.parent.role,
        profile: student.parent.profile,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Change password (for authenticated users, mainly teachers)
exports.changePassword = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { currentPassword, newPassword } = req.body;

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) {
      return res.status(401).json({ error: "Current password is incorrect" });
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: req.user.id },
      data: { password: hashed },
    });

    res.json({ message: "Password changed successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};
