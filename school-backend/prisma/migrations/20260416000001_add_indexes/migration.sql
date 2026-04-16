-- User indexes
CREATE INDEX "User_role_idx" ON "User"("role");
CREATE INDEX "User_schoolId_idx" ON "User"("schoolId");

-- Student indexes
CREATE INDEX "Student_classId_idx" ON "Student"("classId");
CREATE INDEX "Student_parentId_idx" ON "Student"("parentId");

-- Attendance indexes
CREATE INDEX "Attendance_classId_date_idx" ON "Attendance"("classId", "date");
CREATE INDEX "Attendance_studentId_date_idx" ON "Attendance"("studentId", "date");

-- Grade indexes
CREATE INDEX "Grade_studentId_idx" ON "Grade"("studentId");
CREATE INDEX "Grade_studentId_subject_idx" ON "Grade"("studentId", "subject");

-- Fee indexes
CREATE INDEX "Fee_studentId_idx" ON "Fee"("studentId");
CREATE INDEX "Fee_termId_idx" ON "Fee"("termId");
CREATE INDEX "Fee_status_idx" ON "Fee"("status");
CREATE INDEX "Fee_dueDate_idx" ON "Fee"("dueDate");

-- Message indexes
CREATE INDEX "Message_senderId_idx" ON "Message"("senderId");
CREATE INDEX "Message_receiverId_idx" ON "Message"("receiverId");
CREATE INDEX "Message_createdAt_idx" ON "Message"("createdAt");

-- Announcement indexes
CREATE INDEX "Announcement_isPinned_createdAt_idx" ON "Announcement"("isPinned", "createdAt");
CREATE INDEX "Announcement_targetRole_idx" ON "Announcement"("targetRole");
