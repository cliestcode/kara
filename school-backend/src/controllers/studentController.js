// src/controllers/studentController.js
const prisma = require("../lib/prisma");
const bcrypt = require("bcryptjs");
const { validationResult } = require("express-validator");
const { sendWelcomeEmail } = require("../lib/email");
const { smsWelcome } = require("../lib/twilio");

// List all students (with optional filters)
exports.getAllStudents = async (req, res) => {
  try {
    const { classId, parentId } = req.query;
    const where = {};
    if (classId) where.classId = classId;
    if (parentId) where.parentId = parentId;

    const students = await prisma.student.findMany({
      where,
      include: {
        user: { include: { profile: true } },
        class: true,
        parent: { include: { profile: true } },
      },
    });
    res.json({ data: students });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Get a single student by ID
exports.getStudentById = async (req, res) => {
  try {
    const { id } = req.params;
    const student = await prisma.student.findUnique({
      where: { id },
      include: {
        user: { include: { profile: true } },
        class: true,
        parent: {
          include: {
            profile: true,
            children: { include: { user: { include: { profile: true } } } },
          },
        },
        attendances: true,
        grades: true,
        fees: true,
      },
    });
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }
    res.json(student);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Create a new student (creates User + Profile + Student in one transaction)
exports.createStudent = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const {
    email,
    password,
    fullName,
    enrollmentNo,
    classId,
    dateOfBirth,
    nrcNumber,
    parentFullName,
    parentPhone,
    grade,
    examNumber,
  } = req.body;

  try {
    // Check email uniqueness
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: "Email already in use" });
    }

    // Check enrollment number uniqueness
    const existingEnroll = await prisma.student.findUnique({
      where: { enrollmentNo },
    });
    if (existingEnroll) {
      return res
        .status(400)
        .json({ error: "Enrollment number already exists" });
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

    // Validate class if provided
    if (classId) {
      const classExists = await prisma.class.findUnique({
        where: { id: classId },
      });
      if (!classExists) {
        return res.status(400).json({ error: "Class not found" });
      }
    }

    const hashed = await bcrypt.hash(password, 10);
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;

    const student = await prisma.$transaction(async (tx) => {
      // Create parent account if parent details are provided
      let parentId = undefined;
      if (parentFullName) {
        const parentEmail = `parent.${enrollmentNo.toLowerCase()}@kara.local`;
        // Initial password = "Parent@" + enrollmentNo. Parent should change it on first login.
        const parentHashed = await bcrypt.hash(`Parent@${enrollmentNo}`, 10);
        const parentUser = await tx.user.create({
          data: {
            email: parentEmail,
            password: parentHashed,
            role: "PARENT",
            profile: {
              create: {
                fullName: parentFullName,
                phone: parentPhone || undefined,
              },
            },
          },
        });
        parentId = parentUser.id;
      }

      const user = await tx.user.create({
        data: {
          email,
          password: hashed,
          role: "STUDENT",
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

      return tx.student.create({
        data: {
          userId: user.id,
          enrollmentNo,
          classId: classId || undefined,
          parentId,
          grade: grade ? parseInt(grade, 10) : undefined,
          examNumber: examNumber || undefined,
        },
        include: {
          user: { include: { profile: true } },
          class: true,
          parent: { include: { profile: true } },
        },
      });
    });

    res.status(201).json(student);

    // Send welcome notifications (fire-and-forget, after response)
    try {
      await sendWelcomeEmail(email, fullName, "STUDENT");
      const parentPhone = student.parent?.profile?.phone;
      if (parentPhone) await smsWelcome(parentPhone, fullName, "STUDENT");
    } catch (notifyErr) {
      console.error("Welcome notification failed:", notifyErr.message);
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Update a student
exports.updateStudent = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.params;
  const {
    enrollmentNo,
    classId,
    parentId,
    fullName,
    email,
    phone,
    dateOfBirth,
    nrcNumber,
    parentFullName,
    parentPhone,
    grade,
    examNumber,
  } = req.body;

  try {
    // Check if student exists
    const existingStudent = await prisma.student.findUnique({
      where: { id },
      include: { user: { include: { profile: true } } },
    });
    if (!existingStudent) {
      return res.status(404).json({ error: "Student not found" });
    }

    // If enrollment number is being updated, check uniqueness
    if (enrollmentNo && enrollmentNo !== existingStudent.enrollmentNo) {
      const conflict = await prisma.student.findUnique({
        where: { enrollmentNo },
      });
      if (conflict) {
        return res
          .status(400)
          .json({ error: "Enrollment number already exists" });
      }
    }

    // If email is being updated, check uniqueness
    if (email && email !== existingStudent.user.email) {
      const emailConflict = await prisma.user.findUnique({
        where: { email },
      });
      if (emailConflict) {
        return res.status(400).json({ error: "Email already in use" });
      }
    }

    // Validate parent if provided
    if (parentId) {
      const parent = await prisma.user.findUnique({ where: { id: parentId } });
      if (!parent || parent.role !== "PARENT") {
        return res
          .status(400)
          .json({ error: "Invalid parent (user must be a parent)" });
      }
    }

    // Validate class if provided
    if (classId) {
      const classExists = await prisma.class.findUnique({
        where: { id: classId },
      });
      if (!classExists) {
        return res.status(400).json({ error: "Class not found" });
      }
    }

    // Handle avatar upload
    let avatarUrl;
    if (req.file) {
      avatarUrl = `/uploads/avatars/${req.file.filename}`;
    }

    const updated = await prisma.$transaction(async (tx) => {
      // Update user email if changed
      if (email) {
        await tx.user.update({
          where: { id: existingStudent.userId },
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
          where: { userId: existingStudent.userId },
          data: profileData,
        });
      }

      // Update parent profile if parent fields provided
      if (existingStudent.parentId && (parentFullName || parentPhone)) {
        const parentProfileData = {};
        if (parentFullName) parentProfileData.fullName = parentFullName;
        if (parentPhone) parentProfileData.phone = parentPhone;

        await tx.profile.update({
          where: { userId: existingStudent.parentId },
          data: parentProfileData,
        });
      }

      // Update student record
      return tx.student.update({
        where: { id },
        data: {
          ...(enrollmentNo && { enrollmentNo }),
          ...(classId !== undefined && { classId: classId || null }),
          ...(parentId && { parentId }),
          ...(grade !== undefined && { grade: grade ? parseInt(grade, 10) : null }),
          ...(examNumber !== undefined && { examNumber: examNumber || null }),
        },
        include: {
          user: { include: { profile: true } },
          class: true,
          parent: { include: { profile: true } },
        },
      });
    });

    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Delete a student (and their User account)
exports.deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.student.findUnique({
      where: { id },
      select: { userId: true, parentId: true },
    });
    if (!existing) {
      return res.status(404).json({ error: "Student not found" });
    }

    // Deleting the User cascades to Profile + Student
    await prisma.user.delete({ where: { id: existing.userId } });

    // If student had a parent, check if the parent has any remaining children
    if (existing.parentId) {
      const remainingChildren = await prisma.student.count({
        where: { parentId: existing.parentId },
      });
      if (remainingChildren === 0) {
        // Delete the orphaned parent account
        await prisma.user
          .delete({ where: { id: existing.parentId } })
          .catch(() => {});
      }
    }

    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};
