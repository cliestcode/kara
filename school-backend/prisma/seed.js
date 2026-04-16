// prisma/seed.js
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const bcrypt = require("bcryptjs");

require("dotenv").config({
  path: require("path").resolve(__dirname, "../.env"),
});

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // Create Admin
  const adminPassword = await bcrypt.hash("Admin123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@school.com" },
    update: {},
    create: {
      email: "admin@school.com",
      password: adminPassword,
      role: "ADMIN",
      profile: { create: { fullName: "System Admin", phone: "1000000000" } },
    },
  });
  console.log("Admin:", admin.id);

  // Create Teachers
  const teacherPassword = await bcrypt.hash("Teacher123", 10);
  const teacherUser = await prisma.user.upsert({
    where: { email: "teacher@school.com" },
    update: {},
    create: {
      email: "teacher@school.com",
      password: teacherPassword,
      role: "TEACHER",
      profile: { create: { fullName: "Jane Smith", phone: "2000000000" } },
    },
  });

  const teacher = await prisma.teacher.upsert({
    where: { userId: teacherUser.id },
    update: {},
    create: {
      userId: teacherUser.id,
      employeeId: "EMP001",
      subject: "Mathematics",
    },
  });

  const teacher2User = await prisma.user.upsert({
    where: { email: "teacher2@school.com" },
    update: {},
    create: {
      email: "teacher2@school.com",
      password: teacherPassword,
      role: "TEACHER",
      profile: { create: { fullName: "John Doe", phone: "2000000001" } },
    },
  });

  const teacher2 = await prisma.teacher.upsert({
    where: { userId: teacher2User.id },
    update: {},
    create: {
      userId: teacher2User.id,
      employeeId: "EMP002",
      subject: "Science",
    },
  });
  console.log("Teachers:", teacher.id, teacher2.id);

  // Create Classes
  const cls1 = await prisma.class.upsert({
    where: { id: "seed-class-10a" },
    update: {},
    create: {
      id: "seed-class-10a",
      name: "Grade 10",
      section: "A",
      teacherId: teacher.id,
    },
  });
  const cls2 = await prisma.class.upsert({
    where: { id: "seed-class-10b" },
    update: {},
    create: {
      id: "seed-class-10b",
      name: "Grade 10",
      section: "B",
      teacherId: teacher2.id,
    },
  });
  console.log("Classes:", cls1.id, cls2.id);

  // Create Subjects
  const subjects = await Promise.all([
    prisma.subject.upsert({
      where: { code: "MATH" },
      update: {},
      create: { name: "Mathematics", code: "MATH" },
    }),
    prisma.subject.upsert({
      where: { code: "SCI" },
      update: {},
      create: { name: "Science", code: "SCI" },
    }),
    prisma.subject.upsert({
      where: { code: "ENG" },
      update: {},
      create: { name: "English", code: "ENG" },
    }),
    prisma.subject.upsert({
      where: { code: "HIS" },
      update: {},
      create: { name: "History", code: "HIS" },
    }),
    prisma.subject.upsert({
      where: { code: "GEO" },
      update: {},
      create: { name: "Geography", code: "GEO" },
    }),
  ]);
  console.log("Subjects:", subjects.length);

  // Create Parent
  const parentPassword = await bcrypt.hash("Parent123", 10);
  const parentUser = await prisma.user.upsert({
    where: { email: "parent@school.com" },
    update: {},
    create: {
      email: "parent@school.com",
      password: parentPassword,
      role: "PARENT",
      profile: { create: { fullName: "Bob Johnson", phone: "3000000000" } },
    },
  });
  console.log("Parent:", parentUser.id);

  // Create Students
  const studentPassword = await bcrypt.hash("Student123", 10);
  const studentUser = await prisma.user.upsert({
    where: { email: "student@school.com" },
    update: {},
    create: {
      email: "student@school.com",
      password: studentPassword,
      role: "STUDENT",
      profile: {
        create: {
          fullName: "Alice Johnson",
          phone: "4000000000",
          gender: "Female",
        },
      },
    },
  });
  const student = await prisma.student.upsert({
    where: { userId: studentUser.id },
    update: {},
    create: {
      userId: studentUser.id,
      enrollmentNo: "STU001",
      classId: cls1.id,
      parentId: parentUser.id,
    },
  });

  const student2User = await prisma.user.upsert({
    where: { email: "student2@school.com" },
    update: {},
    create: {
      email: "student2@school.com",
      password: studentPassword,
      role: "STUDENT",
      profile: {
        create: {
          fullName: "Charlie Brown",
          phone: "4000000001",
          gender: "Male",
        },
      },
    },
  });
  const student2 = await prisma.student.upsert({
    where: { userId: student2User.id },
    update: {},
    create: {
      userId: student2User.id,
      enrollmentNo: "STU002",
      classId: cls1.id,
      parentId: parentUser.id,
    },
  });
  console.log("Students:", student.id, student2.id);

  // Create Academic Year & Terms
  const year = await prisma.academicYear.upsert({
    where: { name: "2025-2026" },
    update: {},
    create: {
      name: "2025-2026",
      startDate: new Date("2025-09-01"),
      endDate: new Date("2026-06-30"),
      isCurrent: true,
    },
  });
  const term1 = await prisma.term.create({
    data: {
      name: "Term 1",
      academicYearId: year.id,
      startDate: new Date("2025-09-01"),
      endDate: new Date("2026-01-15"),
    },
  });
  const term2 = await prisma.term.create({
    data: {
      name: "Term 2",
      academicYearId: year.id,
      startDate: new Date("2026-01-20"),
      endDate: new Date("2026-06-30"),
    },
  });
  console.log("Academic Year:", year.id, "Terms:", term1.id, term2.id);

  // Create Timetable
  const days = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"];
  const slots = [
    { start: "08:00", end: "09:00" },
    { start: "09:00", end: "10:00" },
    { start: "10:15", end: "11:15" },
    { start: "11:15", end: "12:15" },
  ];
  for (let i = 0; i < days.length; i++) {
    const subjectIdx = i % subjects.length;
    await prisma.timetable.create({
      data: {
        classId: cls1.id,
        subjectId: subjects[subjectIdx].id,
        teacherId: subjectIdx < 2 ? teacher.id : teacher2.id,
        day: days[i],
        startTime: slots[0].start,
        endTime: slots[0].end,
        room: "Room 101",
      },
    });
  }
  console.log("Timetable entries created");

  // Create Attendance (last 10 days)
  const today = new Date();
  for (let d = 0; d < 10; d++) {
    const date = new Date(today);
    date.setDate(date.getDate() - d);
    date.setHours(0, 0, 0, 0);
    if (date.getDay() === 0 || date.getDay() === 6) continue; // Skip weekends

    for (const stu of [student, student2]) {
      await prisma.attendance.create({
        data: {
          studentId: stu.id,
          classId: cls1.id,
          date,
          status: Math.random() > 0.15, // ~85% attendance
        },
      });
    }
  }
  console.log("Attendance records created");

  // Create Grades
  const exams = ["Midterm", "Quiz 1"];
  for (const stu of [student, student2]) {
    for (const exam of exams) {
      for (const subj of subjects.slice(0, 3)) {
        await prisma.grade.create({
          data: {
            studentId: stu.id,
            subject: subj.name,
            exam,
            marks: Math.round(60 + Math.random() * 40),
            maxMarks: 100,
          },
        });
      }
    }
  }
  console.log("Grades created");

  // Create Fees
  for (const stu of [student, student2]) {
    await prisma.fee.create({
      data: {
        studentId: stu.id,
        termId: term1.id,
        description: "Tuition Fee - Term 1",
        amount: 5000,
        paidAmount: stu.id === student.id ? 5000 : 2500,
        status: stu.id === student.id ? "PAID" : "PARTIAL",
        dueDate: new Date("2025-10-01"),
        paidAt: stu.id === student.id ? new Date("2025-09-15") : null,
      },
    });
    await prisma.fee.create({
      data: {
        studentId: stu.id,
        termId: term2.id,
        description: "Tuition Fee - Term 2",
        amount: 5000,
        dueDate: new Date("2026-02-01"),
        status: "UNPAID",
      },
    });
  }
  console.log("Fees created");

  // Create Announcements
  await prisma.announcement.create({
    data: {
      title: "Welcome to Academic Year 2025-2026",
      content:
        "We are excited to welcome all students and staff. Please review the timetable.",
      authorId: admin.id,
      isPinned: true,
    },
  });
  await prisma.announcement.create({
    data: {
      title: "Midterm Exams Schedule",
      content:
        "Midterm exams will begin on November 15th. Please prepare accordingly.",
      authorId: admin.id,
      targetRole: "STUDENT",
    },
  });
  await prisma.announcement.create({
    data: {
      title: "Staff Meeting",
      content:
        "There will be a staff meeting on Friday at 3 PM in the conference room.",
      authorId: admin.id,
      targetRole: "TEACHER",
    },
  });
  console.log("Announcements created");

  console.log("\nSeeding complete! Test accounts:");
  console.log("  Admin:    admin@school.com / Admin123");
  console.log("  Teacher:  teacher@school.com / Teacher123");
  console.log("  Teacher2: teacher2@school.com / Teacher123");
  console.log("  Parent:   parent@school.com / Parent123");
  console.log("  Student:  student@school.com / Student123");
  console.log("  Student2: student2@school.com / Student123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
