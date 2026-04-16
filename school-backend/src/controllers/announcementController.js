// src/controllers/announcementController.js
const prisma = require("../lib/prisma");
const { validationResult } = require("express-validator");
const { sendAnnouncementEmail } = require("../lib/email");
const { smsAnnouncement } = require("../lib/twilio");

exports.getAnnouncements = async (req, res) => {
  try {
    const { page, limit, skip } = req.pagination;
    const { search } = req.query;

    const where = {};
    // Filter by role visibility
    if (req.user.role !== "ADMIN") {
      where.OR = [{ targetRole: req.user.role }, { targetRole: null }];
    }
    if (search) {
      where.AND = [
        ...(where.AND || []),
        {
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            { content: { contains: search, mode: "insensitive" } },
          ],
        },
      ];
    }

    const [announcements, total] = await Promise.all([
      prisma.announcement.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
        include: { author: { include: { profile: true } } },
      }),
      prisma.announcement.count({ where }),
    ]);

    res.paginate(announcements, total);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getAnnouncementById = async (req, res) => {
  try {
    const announcement = await prisma.announcement.findUnique({
      where: { id: req.params.id },
      include: { author: { include: { profile: true } } },
    });
    if (!announcement)
      return res.status(404).json({ error: "Announcement not found" });
    res.json(announcement);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.createAnnouncement = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const { title, content, targetRole, isPinned } = req.body;
    const announcement = await prisma.announcement.create({
      data: {
        title,
        content,
        authorId: req.user.id,
        targetRole: targetRole || null,
        isPinned: isPinned || false,
      },
      include: { author: { include: { profile: true } } },
    });

    // Notify targeted users (fire-and-forget)
    try {
      const userWhere = { isActive: true };
      if (targetRole) userWhere.role = targetRole;
      const users = await prisma.user.findMany({
        where: userWhere,
        select: { email: true, profile: { select: { phone: true } } },
      });
      // Send in parallel batches of 10
      for (let i = 0; i < users.length; i += 10) {
        const batch = users.slice(i, i + 10);
        await Promise.allSettled(
          batch.flatMap((u) => {
            const tasks = [];
            if (u.email)
              tasks.push(sendAnnouncementEmail(u.email, announcement));
            if (u.profile?.phone)
              tasks.push(smsAnnouncement(u.profile.phone, announcement));
            return tasks;
          }),
        );
      }
    } catch (notifyErr) {
      console.error("Announcement notification failed:", notifyErr.message);
    }

    res.status(201).json(announcement);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.updateAnnouncement = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const { title, content, targetRole, isPinned } = req.body;
    const data = {};
    if (title !== undefined) data.title = title;
    if (content !== undefined) data.content = content;
    if (targetRole !== undefined) data.targetRole = targetRole || null;
    if (isPinned !== undefined) data.isPinned = isPinned;

    const announcement = await prisma.announcement.update({
      where: { id: req.params.id },
      data,
      include: { author: { include: { profile: true } } },
    });
    res.json(announcement);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.deleteAnnouncement = async (req, res) => {
  try {
    await prisma.announcement.delete({ where: { id: req.params.id } });
    res.json({ message: "Announcement deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};
