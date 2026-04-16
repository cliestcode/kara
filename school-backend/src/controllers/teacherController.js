// src/controllers/teacherController.js
const prisma = require("../lib/prisma");
const bcrypt = require("bcryptjs");
const { validationResult } = require("express-validator");
const { sendWelcomeEmail } = require("../lib/email");
const { smsWelcome } = require("../lib/twilio");

exports.getAllTeachers = async (req, res) => {
  try {
    const teachers = await prisma.teacher.findMany({
      include: {
        user: { include: { profile: true } },
        classes: true,
      },
    });
    res.json({ data: teachers });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getTeacherById = async (req, res) => {
  try {
    const teacher = await prisma.teacher.findUnique({
      where: { id: req.params.id },
      include: {
        user: { include: { profile: true } },
        classes: { include: { students: true } },
      },
    });
    if (!teacher) return res.status(404).json({ error: "Teacher not found" });
    res.json(teacher);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.createTeacher = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  const {
    email,
    password,
    fullName,
    employeeId,
    subject,
    dateOfBirth,
    nrcNumber,
  } = req.body;

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: "Email already in use" });
    }

    const existingEmp = await prisma.teacher.findUnique({
      where: { employeeId },
    });
    if (existingEmp) {
      return res.status(400).json({ error: "Employee ID already exists" });
    }

    // Photo is required
    if (!req.file) {
      return res.status(400).json({ error: "Passport photo is required" });
    }

    // If 18+ years old, NRC number is required
    if (dateOfBirth) {
      const age = Math.floor(
        (Date.now() - new Date(dateOfBirth).getTime()) /
          (365.25 * 24 * 60 * 60 * 1000),
      );
      if (age >= 18 && !nrcNumber) {
        return res.status(400).json({
          error: "NRC number is required for users 18 years and above",
        });
      }
    }

    const hashed = await bcrypt.hash(password, 10);
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;

    const teacher = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          password: hashed,
          role: "TEACHER",
          profile: {
            create: {
              fullName,
              avatarUrl,
              dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
              nrcNumber: nrcNumber || undefined,
            },
          },
        },
      });

      return tx.teacher.create({
        data: {
          userId: user.id,
          employeeId,
          subject: subject || undefined,
        },
        include: {
          user: { include: { profile: true } },
          classes: true,
        },
      });
    });

    res.status(201).json(teacher);

    // Send welcome email (fire-and-forget, after response)
    try {
      const teacherEmail = teacher.user?.email;
      const teacherName = teacher.user?.profile?.fullName;
      if (teacherEmail)
        await sendWelcomeEmail(
          teacherEmail,
          teacherName || "Teacher",
          "TEACHER",
        );
      // Send welcome SMS (fire-and-forget)
      const teacherPhone = teacher.user?.profile?.phone;
      if (teacherPhone)
        await smsWelcome(teacherPhone, teacherName || "Teacher", "TEACHER");
    } catch (emailErr) {
      console.error("Welcome notification failed:", emailErr.message);
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.updateTeacher = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const {
      employeeId,
      subject,
      fullName,
      email,
      phone,
      dateOfBirth,
      nrcNumber,
    } = req.body;

    // Check if teacher exists
    const existingTeacher = await prisma.teacher.findUnique({
      where: { id: req.params.id },
      include: { user: { include: { profile: true } } },
    });
    if (!existingTeacher) {
      return res.status(404).json({ error: "Teacher not found" });
    }

    // If employeeId is being updated, check uniqueness
    if (employeeId && employeeId !== existingTeacher.employeeId) {
      const conflict = await prisma.teacher.findUnique({
        where: { employeeId },
      });
      if (conflict) {
        return res.status(400).json({ error: "Employee ID already exists" });
      }
    }

    // If email is being updated, check uniqueness
    if (email && email !== existingTeacher.user.email) {
      const emailConflict = await prisma.user.findUnique({
        where: { email },
      });
      if (emailConflict) {
        return res.status(400).json({ error: "Email already in use" });
      }
    }

    // Handle avatar upload
    let avatarUrl;
    if (req.file) {
      avatarUrl = `/uploads/avatars/${req.file.filename}`;
    }

    const teacher = await prisma.$transaction(async (tx) => {
      // Update user email if changed
      if (email) {
        await tx.user.update({
          where: { id: existingTeacher.userId },
          data: { email },
        });
      }

      // Update profile fields
      const profileData = {};
      if (fullName) profileData.fullName = fullName;
      if (phone !== undefined) profileData.phone = phone || null;
      if (dateOfBirth) profileData.dateOfBirth = new Date(dateOfBirth);
      if (nrcNumber !== undefined) profileData.nrcNumber = nrcNumber || null;
      if (avatarUrl) profileData.avatarUrl = avatarUrl;

      if (Object.keys(profileData).length > 0) {
        await tx.profile.update({
          where: { userId: existingTeacher.userId },
          data: profileData,
        });
      }

      // Update teacher record
      return tx.teacher.update({
        where: { id: req.params.id },
        data: {
          ...(employeeId && { employeeId }),
          ...(subject !== undefined && { subject: subject || null }),
        },
        include: { user: { include: { profile: true } }, classes: true },
      });
    });

    res.json(teacher);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.deleteTeacher = async (req, res) => {
  try {
    const existing = await prisma.teacher.findUnique({
      where: { id: req.params.id },
      select: { userId: true },
    });
    if (!existing) {
      return res.status(404).json({ error: "Teacher not found" });
    }
    // Deleting the User cascades to Profile + Teacher
    await prisma.user.delete({ where: { id: existing.userId } });
    res.json({ message: "Teacher deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};
