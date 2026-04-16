// Helper to fill template placeholders with data
function fillTemplate(template, data) {
  return template.replace(/{{\s*(\w+)\s*}}/g, (match, key) => {
    return key in data ? data[key] : match;
  });
}
// Helper to convert relative URLs to absolute URLs
function makeAbsolute(req, url) {
  if (!url) return url;
  if (/^https?:\/\//i.test(url)) return url;
  // If already absolute, return as is
  if (url.startsWith("/")) {
    return `${req.protocol}://${req.get("host")}${url}`;
  }
  return url;
}
// Generate ID Card Image (PNG)
exports.generateIdCardImage = async (req, res) => {
  try {
    const { studentId } = req.params;
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: { user: { include: { profile: true } }, class: true },
    });
    if (!student) return res.status(404).json({ error: "Student not found" });
    const school = await prisma.school.findFirst();
    const missingFields = [];
    if (!school?.logoUrl) missingFields.push("School Logo");
    if (!school?.name) missingFields.push("School Name");
    if (!school?.address) missingFields.push("School Address");
    if (!school?.motto) missingFields.push("School Motto");
    if (!student.user.profile.avatarUrl) missingFields.push("Student Photo");
    if (!student.user.profile.fullName) missingFields.push("Student Name");
    if (!student.class?.name) missingFields.push("Student Class");
    if (!student.enrollmentNo) missingFields.push("Enrollment Number");
    if (!school?.coatOfArmsUrl && !process.env.COAT_OF_ARMS_URL)
      missingFields.push("Coat of Arms");
    if (missingFields.length > 0) {
      const fieldLinks = {
        "School Logo": "/admin/school/settings",
        "School Name": "/admin/school/settings",
        "School Address": "/admin/school/settings",
        "School Motto": "/admin/school/settings",
        "Coat of Arms": "/admin/school/settings",
        "Student Photo": `/admin/students/${studentId}/edit`,
        "Student Name": `/admin/students/${studentId}/edit`,
        "Enrollment Number": `/admin/students/${studentId}/edit`,
      };
      const msg = `Missing required ID card fields: ${missingFields.join(", ")}`;
      const links = missingFields.map((f) => ({
        field: f,
        url: fieldLinks[f] || "/admin",
      }));
      return res.status(400).json({
        error: msg,
        missingFields: links,
      });
    }
    let examNumbersHtml = "";
    if (student.grade === 7 && student.examNo7) {
      examNumbersHtml += `<div class=\"exam-numbers\" style=\"font-size: 0.85rem; color: #444; margin-top: 2px\"><div>Grade 7 Exam No: ${student.examNo7}</div></div>`;
    }
    if (student.grade === 9 && student.examNo9) {
      examNumbersHtml += `<div class=\"exam-numbers\" style=\"font-size: 0.85rem; color: #444; margin-top: 2px\"><div>Grade 9 Exam No: ${student.examNo9}</div></div>`;
    }
    if (student.grade === 12 && student.examNo12) {
      examNumbersHtml += `<div class=\"exam-numbers\" style=\"font-size: 0.85rem; color: #444; margin-top: 2px\"><div>Grade 12 Exam No: ${student.examNo12}</div></div>`;
    }
    const data = {
      coatOfArmsUrl:
        makeAbsolute(req, school?.coatOfArmsUrl) ||
        process.env.COAT_OF_ARMS_URL ||
        "https://placehold.co/80x80?text=Arms",
      schoolLogo:
        makeAbsolute(req, school?.logoUrl) ||
        "https://placehold.co/80x80?text=Logo",
      schoolName: school?.name || "School Name",
      schoolAddress: school?.address || "School Address",
      schoolMotto: school?.motto || "",
      studentPhoto:
        makeAbsolute(req, student.user.profile.avatarUrl) ||
        "https://placehold.co/70x90?text=Photo",
      studentName: student.user.profile.fullName,
      studentClass: student.class?.name || "-",
      enrollmentNo: student.enrollmentNo || "-",
      examNumbersHtml,
    };
    const templatePath = path.join(
      __dirname,
      "../templates/idCardTemplate.html",
    );
    let template;
    try {
      template = fs.readFileSync(templatePath, "utf8");
    } catch (e) {
      console.error("Failed to read ID card template:", e);
      return res
        .status(500)
        .json({ error: "Template file missing or unreadable" });
    }
    const html = fillTemplate(template, data);
    const browser = await puppeteer.launch({ headless: "new" });
    const page = await browser.newPage();
    await page.setContent(html, {
      waitUntil: "domcontentloaded",
      timeout: 10000,
    });
    await page.waitForTimeout(1200); // Wait for images to load
    const imageBuffer = await page.screenshot({
      type: "png",
      fullPage: false,
      clip: { x: 0, y: 0, width: 340, height: 210 },
    });
    await browser.close();
    res.setHeader("Content-Type", "image/png");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=ID-${data.studentName}.png`,
    );
    res.send(imageBuffer);
  } catch (err) {
    console.error("ID card image error:", err);
    res.status(500).json({ error: "Failed to generate ID card image" });
  }
};
// src/controllers/idCardController.js
const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer");
const prisma = require("../lib/prisma");
exports.generateIdCardPdf = async (req, res) => {
  try {
    const { studentId } = req.params;
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: { user: { include: { profile: true } }, class: true },
    });
    if (!student) return res.status(404).json({ error: "Student not found" });
    const school = await prisma.school.findFirst();
    const missingFields = [];
    if (!school?.logoUrl) missingFields.push("School Logo");
    if (!school?.name) missingFields.push("School Name");
    if (!school?.address) missingFields.push("School Address");
    if (!school?.motto) missingFields.push("School Motto");
    if (!student.user.profile.avatarUrl) missingFields.push("Student Photo");
    if (!student.user.profile.fullName) missingFields.push("Student Name");
    if (!student.class?.name) missingFields.push("Student Class");
    if (!student.enrollmentNo) missingFields.push("Enrollment Number");
    if (!school?.coatOfArmsUrl && !process.env.COAT_OF_ARMS_URL)
      missingFields.push("Coat of Arms");
    if (missingFields.length > 0) {
      const fieldLinks = {
        "School Logo": "/admin/school/settings",
        "School Name": "/admin/school/settings",
        "School Address": "/admin/school/settings",
        "School Motto": "/admin/school/settings",
        "Coat of Arms": "/admin/school/settings",
        "Student Photo": `/admin/students/${studentId}/edit`,
        "Student Name": `/admin/students/${studentId}/edit`,
        "Enrollment Number": `/admin/students/${studentId}/edit`,
      };
      const msg = `Missing required ID card fields: ${missingFields.join(", ")}`;
      const links = missingFields.map((f) => ({
        field: f,
        url: fieldLinks[f] || "/admin",
      }));
      console.error(msg, links);
      return res.status(400).json({
        error: msg,
        missingFields: links,
      });
    }
    let examNumbersHtml = "";
    if (student.grade === 7 && student.examNo7) {
      examNumbersHtml += `<div class=\"exam-numbers\" style=\"font-size: 0.85rem; color: #444; margin-top: 2px\"><div>Grade 7 Exam No: ${student.examNo7}</div></div>`;
    }
    if (student.grade === 9 && student.examNo9) {
      examNumbersHtml += `<div class=\"exam-numbers\" style=\"font-size: 0.85rem; color: #444; margin-top: 2px\"><div>Grade 9 Exam No: ${student.examNo9}</div></div>`;
    }
    if (student.grade === 12 && student.examNo12) {
      examNumbersHtml += `<div class=\"exam-numbers\" style=\"font-size: 0.85rem; color: #444; margin-top: 2px\"><div>Grade 12 Exam No: ${student.examNo12}</div></div>`;
    }
    const data = {
      coatOfArmsUrl:
        makeAbsolute(req, school?.coatOfArmsUrl) ||
        process.env.COAT_OF_ARMS_URL ||
        "https://placehold.co/80x80?text=Arms",
      schoolLogo:
        makeAbsolute(req, school?.logoUrl) ||
        "https://placehold.co/80x80?text=Logo",
      schoolName: school?.name || "School Name",
      schoolAddress: school?.address || "School Address",
      schoolMotto: school?.motto || "",
      studentPhoto:
        makeAbsolute(req, student.user.profile.avatarUrl) ||
        "https://placehold.co/70x90?text=Photo",
      studentName: student.user.profile.fullName,
      studentClass: student.class?.name || "-",
      enrollmentNo: student.enrollmentNo || "-",
      examNumbersHtml,
    };
    const templatePath = path.join(
      __dirname,
      "../templates/idCardTemplate.html",
    );
    let template;
    try {
      template = fs.readFileSync(templatePath, "utf8");
    } catch (e) {
      console.error("Failed to read ID card template:", e);
      return res
        .status(500)
        .json({ error: "Template file missing or unreadable" });
    }
    const html = fillTemplate(template, data);
    const browser = await puppeteer.launch({ headless: "new" });
    const page = await browser.newPage();
    await page.setContent(html, {
      waitUntil: "domcontentloaded",
      timeout: 10000,
    });
    // Wait for images to load (Puppeteer compatibility)
    await new Promise((resolve) => setTimeout(resolve, 1200));
    const pdfBuffer = await page.pdf({
      printBackground: true,
      format: "A4",
    });
    await browser.close();
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=ID-${data.studentName}.pdf`,
    );
    res.send(pdfBuffer);
  } catch (err) {
    console.error("ID card PDF error:", err);
    res.status(500).json({ error: "Failed to generate ID card PDF" });
  }
};
