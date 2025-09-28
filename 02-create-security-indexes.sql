-- Additional security-focused indexes for audit logs and performance

-- Audit logs indexes for security monitoring
CREATE INDEX idx_audit_logs_action_date ON audit_logs(action, created_at DESC);
CREATE INDEX idx_audit_logs_ip_date ON audit_logs(ip_address, created_at DESC);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id);

-- User security indexes
CREATE INDEX idx_users_last_login ON users(last_login DESC);
CREATE INDEX idx_users_session_expires ON users(session_expires);
CREATE INDEX idx_users_active_role ON users(is_active, role);

-- Performance indexes for common queries
CREATE INDEX idx_students_enrollment_date ON students(enrollment_date DESC);
CREATE INDEX idx_grades_type_date ON grades(grade_type, date_assigned DESC);

-- Composite indexes for complex queries
CREATE INDEX idx_attendance_student_status_date ON attendance(student_id, status, date DESC);
CREATE INDEX idx_grades_student_class_date ON grades(student_id, class_id, date_graded DESC);

-- Partial indexes for active records only
CREATE INDEX idx_active_users_school ON users(school_id, role) WHERE is_active = true;
CREATE INDEX idx_active_students_class ON students(class_id, grade_level) WHERE is_active = true;
CREATE INDEX idx_active_classes_teacher ON classes(teacher_id, academic_year) WHERE is_active = true;

-- Text search indexes for audit logs
CREATE INDEX idx_audit_logs_text_search ON audit_logs USING gin(to_tsvector('english', action || ' ' || COALESCE(resource_type, '')));

-- Security constraint: Prevent duplicate active sessions per user
CREATE UNIQUE INDEX idx_unique_active_session ON users(id) WHERE session_token IS NOT NULL AND session_expires > NOW();

-- Add check constraints for data integrity
ALTER TABLE users ADD CONSTRAINT check_valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');
ALTER TABLE users ADD CONSTRAINT check_valid_role CHECK (role IN ('admin', 'principal', 'teacher', 'parent', 'student'));
ALTER TABLE attendance ADD CONSTRAINT check_valid_status CHECK (status IN ('present', 'absent', 'late', 'excused'));
ALTER TABLE grades ADD CONSTRAINT check_valid_grade_type CHECK (grade_type IN ('quiz', 'exam', 'homework', 'project', 'participation'));
ALTER TABLE grades ADD CONSTRAINT check_positive_points CHECK (grade_value >= 0 AND max_points > 0);

-- Add triggers for automatic audit logging
CREATE OR REPLACE FUNCTION audit_trigger_function()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO audit_logs (school_id, action, resource_type, resource_id, new_values, created_at)
        VALUES (NEW.school_id, 'CREATE_' || TG_TABLE_NAME, TG_TABLE_NAME, NEW.id::text, row_to_json(NEW), NOW());
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO audit_logs (school_id, action, resource_type, resource_id, old_values, new_values, created_at)
        VALUES (NEW.school_id, 'UPDATE_' || TG_TABLE_NAME, TG_TABLE_NAME, NEW.id::text, row_to_json(OLD), row_to_json(NEW), NOW());
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO audit_logs (school_id, action, resource_type, resource_id, old_values, created_at)
        VALUES (OLD.school_id, 'DELETE_' || TG_TABLE_NAME, TG_TABLE_NAME, OLD.id::text, row_to_json(OLD), NOW());
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create audit triggers for sensitive tables
CREATE TRIGGER audit_users_trigger
    AFTER INSERT OR UPDATE OR DELETE ON users
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_students_trigger
    AFTER INSERT OR UPDATE OR DELETE ON students
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_grades_trigger
    AFTER INSERT OR UPDATE OR DELETE ON grades
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();
