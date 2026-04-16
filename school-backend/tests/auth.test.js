// tests/auth.test.js
const request = require("supertest");

const BASE_URL = process.env.TEST_URL || "http://localhost:5000";

describe("Auth Endpoints", () => {
  const testEmail = `test_${Date.now()}@school.com`;
  let token;

  test("POST /api/auth/register - should register a new user", async () => {
    const res = await request(BASE_URL).post("/api/auth/register").send({
      email: testEmail,
      password: "TestPass123",
      fullName: "Test User",
      role: "STUDENT",
    });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty("token");
    expect(res.body.user.email).toBe(testEmail);
    token = res.body.token;
  });

  test("POST /api/auth/register - should reject duplicate email", async () => {
    const res = await request(BASE_URL).post("/api/auth/register").send({
      email: testEmail,
      password: "TestPass123",
      fullName: "Test User 2",
      role: "STUDENT",
    });
    expect(res.statusCode).toBe(400);
  });

  test("POST /api/auth/login - should login with valid credentials", async () => {
    const res = await request(BASE_URL).post("/api/auth/login").send({
      email: testEmail,
      password: "TestPass123",
    });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("token");
  });

  test("POST /api/auth/login - should reject invalid password", async () => {
    const res = await request(BASE_URL).post("/api/auth/login").send({
      email: testEmail,
      password: "WrongPassword",
    });
    expect(res.statusCode).toBe(400);
  });

  test("GET /api/auth/me - should return current user", async () => {
    const res = await request(BASE_URL)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.email).toBe(testEmail);
    expect(res.body).toHaveProperty("profile");
  });

  test("GET /api/auth/me - should reject without token", async () => {
    const res = await request(BASE_URL).get("/api/auth/me");
    expect(res.statusCode).toBe(401);
  });
});

describe("Dashboard Endpoints", () => {
  let adminToken;

  beforeAll(async () => {
    const res = await request(BASE_URL).post("/api/auth/login").send({
      email: "admin@school.com",
      password: "Admin123",
    });
    adminToken = res.body.token;
  });

  test("GET /api/dashboard/admin - should return admin stats", async () => {
    const res = await request(BASE_URL)
      .get("/api/dashboard/admin")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("stats");
    expect(res.body.stats).toHaveProperty("totalStudents");
    expect(res.body.stats).toHaveProperty("totalTeachers");
  });
});

describe("CRUD Endpoints", () => {
  let adminToken;

  beforeAll(async () => {
    const res = await request(BASE_URL).post("/api/auth/login").send({
      email: "admin@school.com",
      password: "Admin123",
    });
    adminToken = res.body.token;
  });

  test("GET /api/students - should list students", async () => {
    const res = await request(BASE_URL)
      .get("/api/students")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test("GET /api/classes - should list classes", async () => {
    const res = await request(BASE_URL)
      .get("/api/classes")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test("GET /api/subjects - should list subjects", async () => {
    const res = await request(BASE_URL)
      .get("/api/subjects")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test("GET /api/announcements - should list announcements", async () => {
    const res = await request(BASE_URL)
      .get("/api/announcements")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("data");
    expect(res.body).toHaveProperty("pagination");
  });

  test("GET /api/fees - should list fees", async () => {
    const res = await request(BASE_URL)
      .get("/api/fees")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("data");
  });

  test("GET /api/academic-years - should return academic year", async () => {
    const res = await request(BASE_URL)
      .get("/api/academic-years")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
  });

  test("GET /api/reports/attendance - should return attendance report", async () => {
    const res = await request(BASE_URL)
      .get("/api/reports/attendance")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
  });
});

describe("Role-based Access", () => {
  let studentToken;

  beforeAll(async () => {
    const res = await request(BASE_URL).post("/api/auth/login").send({
      email: "student@school.com",
      password: "Student123",
    });
    studentToken = res.body.token;
  });

  test("Student should not access admin dashboard", async () => {
    const res = await request(BASE_URL)
      .get("/api/dashboard/admin")
      .set("Authorization", `Bearer ${studentToken}`);
    expect(res.statusCode).toBe(403);
  });

  test("Student should access student dashboard", async () => {
    const res = await request(BASE_URL)
      .get("/api/dashboard/student")
      .set("Authorization", `Bearer ${studentToken}`);
    expect(res.statusCode).toBe(200);
  });

  test("Student should not create classes", async () => {
    const res = await request(BASE_URL)
      .post("/api/classes")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({ name: "Hack Class" });
    expect(res.statusCode).toBe(403);
  });
});
