// src/controllers/idCardController.js
const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer");
const prisma = require("../lib/prisma");

const TEMPLATE_PATH = path.join(__dirname, "../templates/idCardTemplate.html");

function fillTemplate(template, data) {
  return template.replace(/{{\s*(\w+)\s*}}/g, (_, key) =>
    key in data ? data[key] : "",
  );
}

const UPLOADS_DIR = path.join(__dirname, "../../uploads");

// Convert a local /uploads/... path or absolute URL to a base64 data URI.
// Puppeteer can't reliably fetch from localhost, so we embed images directly.
function toDataUri(urlOrPath) {
  if (!urlOrPath) return null;
  try {
    let filePath;
    if (/^https?:\/\//i.test(urlOrPath)) {
      // External URL — return as-is and let the browser load it
      return urlOrPath;
    } else if (urlOrPath.startsWith("/uploads/")) {
      filePath = path.join(UPLOADS_DIR, urlOrPath.replace(/^\/uploads\//, ""));
    } else {
      return null;
    }
    const buf = fs.readFileSync(filePath);
    const ext = path.extname(filePath).toLowerCase().replace(".", "");
    const mime = ext === "jpg" || ext === "jpeg" ? "image/jpeg"
      : ext === "png" ? "image/png"
      : ext === "webp" ? "image/webp"
      : "image/jpeg";
    return `data:${mime};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

async function fetchStudentData(studentId) {
  return prisma.student.findUnique({
    where: { id: studentId },
    include: { user: { include: { profile: true } }, class: true },
  });
}

function buildTemplateData(student, school) {
  return {
    coatOfArmsUrl:
      toDataUri(school?.coatOfArmsUrl) ||
      process.env.COAT_OF_ARMS_URL ||
      "https://placehold.co/80x80?text=Arms",
    schoolLogo:
      toDataUri(school?.logoUrl) ||
      "https://placehold.co/80x80?text=Logo",
    schoolName: school?.name || "School Name",
    schoolAddress: school?.address || "",
    schoolMotto: school?.motto || "",
    studentPhoto:
      toDataUri(student.user.profile?.avatarUrl) ||
      "https://placehold.co/70x90?text=Photo",
    studentName: student.user.profile?.fullName || "—",
    studentClass: student.class?.name || "—",
    enrollmentNo: student.enrollmentNo || "—",
    examNumbersHtml: [7, 9, 12].includes(student.grade) && student.examNumber
      ? `<div style="font-size:0.82rem;color:#444;margin-top:2px">Grade ${student.grade} Exam No: <strong>${student.examNumber}</strong></div>`
      : "",
  };
}

async function renderHtml(html) {
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "domcontentloaded", timeout: 15000 });
    await new Promise((r) => setTimeout(r, 200));
    return { browser, page };
  } catch (err) {
    await browser.close();
    throw err;
  }
}

exports.generateIdCardImage = async (req, res) => {
  try {
    const { studentId } = req.params;
    const student = await fetchStudentData(studentId);
    if (!student) return res.status(404).json({ error: "Student not found" });

    const school = await prisma.school.findFirst();

    let template;
    try {
      template = fs.readFileSync(TEMPLATE_PATH, "utf8");
    } catch {
      return res.status(500).json({ error: "ID card template missing" });
    }

    const html = fillTemplate(template, buildTemplateData(student, school));
    const { browser, page } = await renderHtml(html);

    const imageBuffer = await page.screenshot({
      type: "png",
      clip: { x: 0, y: 0, width: 340, height: 210 },
    });
    await browser.close();

    const name = student.user.profile?.fullName || studentId;
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Content-Disposition", `inline; filename="ID-${name}.png"`);
    res.send(imageBuffer);
  } catch (err) {
    console.error("ID card image error:", err);
    res.status(500).json({ error: "Failed to generate ID card image" });
  }
};

exports.generateIdCardPdf = async (req, res) => {
  try {
    const { studentId } = req.params;
    const student = await fetchStudentData(studentId);
    if (!student) return res.status(404).json({ error: "Student not found" });

    const school = await prisma.school.findFirst();

    let template;
    try {
      template = fs.readFileSync(TEMPLATE_PATH, "utf8");
    } catch {
      return res.status(500).json({ error: "ID card template missing" });
    }

    const html = fillTemplate(template, buildTemplateData(student, school));
    const { browser, page } = await renderHtml(html);

    const pdfBuffer = await page.pdf({
      printBackground: true,
      width: "340px",
      height: "210px",
    });
    await browser.close();

    const name = student.user.profile?.fullName || studentId;
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="ID-${name}.pdf"`);
    res.send(pdfBuffer);
  } catch (err) {
    console.error("ID card PDF error:", err);
    res.status(500).json({ error: "Failed to generate ID card PDF" });
  }
};
