USE school_erp;
CREATE TABLE schools (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(40) NOT NULL UNIQUE, name VARCHAR(150) NOT NULL, logo_url VARCHAR(500)
);
CREATE TABLE users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, school_id BIGINT NOT NULL,
  username VARCHAR(80) NOT NULL, password_hash CHAR(60) NOT NULL,
  role ENUM('SUPER_ADMIN','SCHOOL_ADMIN','TEACHER','PARENT','STUDENT') NOT NULL,
  token_version INT NOT NULL DEFAULT 0,
  password_changed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (school_id, username), UNIQUE (school_id, id),
  FOREIGN KEY (school_id) REFERENCES schools(id)
);
CREATE TABLE sections (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, school_id BIGINT NOT NULL,
  name VARCHAR(30) NOT NULL,
  UNIQUE (school_id, name), UNIQUE (school_id, id),
  FOREIGN KEY (school_id) REFERENCES schools(id)
);
-- Composite foreign keys make cross-school links impossible.
CREATE TABLE students (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, school_id BIGINT NOT NULL,
  user_id BIGINT NULL, section_id BIGINT NOT NULL,
  admission_no VARCHAR(30) NOT NULL, full_name VARCHAR(120) NOT NULL,
  UNIQUE (school_id, admission_no), UNIQUE (school_id, id), UNIQUE (school_id, user_id),
  FOREIGN KEY (school_id, user_id) REFERENCES users(school_id, id),
  FOREIGN KEY (school_id, section_id) REFERENCES sections(school_id, id)
);
CREATE TABLE guardian_students (
  school_id BIGINT NOT NULL, user_id BIGINT NOT NULL, student_id BIGINT NOT NULL,
  relation VARCHAR(30) NOT NULL,
  PRIMARY KEY (school_id, user_id, student_id),
  FOREIGN KEY (school_id, user_id) REFERENCES users(school_id, id),
  FOREIGN KEY (school_id, student_id) REFERENCES students(school_id, id)
);
CREATE TABLE teacher_sections (
  school_id BIGINT NOT NULL, user_id BIGINT NOT NULL, section_id BIGINT NOT NULL,
  PRIMARY KEY (school_id, user_id, section_id),
  FOREIGN KEY (school_id, user_id) REFERENCES users(school_id, id),
  FOREIGN KEY (school_id, section_id) REFERENCES sections(school_id, id)
);
CREATE TABLE attendance (
  school_id BIGINT NOT NULL, student_id BIGINT NOT NULL, day DATE NOT NULL,
  status ENUM('PRESENT','ABSENT','LEAVE','HOLIDAY') NOT NULL,
  PRIMARY KEY (school_id, student_id, day),
  FOREIGN KEY (school_id, student_id) REFERENCES students(school_id, id)
);
INSERT INTO schools (code, name) VALUES ('PLATFORM', 'Platform Administration');
