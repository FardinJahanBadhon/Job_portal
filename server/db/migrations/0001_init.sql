-- Job Portal — core schema (irreducible core: profile, posting, search, apply, moderation)
-- MySQL 8+. IDs are UUIDs (CHAR(36)) generated in application code.

SET NAMES utf8mb4;

CREATE TABLE users (
  id CHAR(36) PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(30) NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('SEEKER','EMPLOYER','ADMIN') NOT NULL,
  status ENUM('ACTIVE','SUSPENDED','BANNED') NOT NULL DEFAULT 'ACTIVE',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE districts (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  division VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE categories (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  slug VARCHAR(150) NOT NULL UNIQUE,
  parent_id CHAR(36) NULL,
  CONSTRAINT fk_categories_parent FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL,
  INDEX idx_categories_parent (parent_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE seeker_profiles (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL UNIQUE,
  full_name VARCHAR(150) NOT NULL,
  father_name VARCHAR(150) NULL,
  mother_name VARCHAR(150) NULL,
  date_of_birth DATE NULL,
  gender ENUM('MALE','FEMALE','OTHER') NULL,
  marital_status ENUM('SINGLE','MARRIED','OTHER') NULL,
  nationality VARCHAR(100) NULL,
  alternate_phone VARCHAR(30) NULL,
  present_address VARCHAR(255) NULL,
  permanent_address VARCHAR(255) NULL,
  district_id CHAR(36) NULL,
  photo_url VARCHAR(500) NULL,
  headline VARCHAR(200) NULL,
  career_objective TEXT NULL,
  expected_salary_min INT NULL,
  expected_salary_max INT NULL,
  salary_negotiable BOOLEAN NOT NULL DEFAULT TRUE,
  availability VARCHAR(100) NULL,
  profile_completeness INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_seeker_profiles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_seeker_profiles_district FOREIGN KEY (district_id) REFERENCES districts(id) ON DELETE SET NULL,
  INDEX idx_seeker_profiles_district (district_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE seeker_preferred_employment_types (
  seeker_profile_id CHAR(36) NOT NULL,
  employment_type ENUM('FULL_TIME','PART_TIME','CONTRACT','INTERNSHIP','FREELANCE') NOT NULL,
  PRIMARY KEY (seeker_profile_id, employment_type),
  CONSTRAINT fk_pref_emp_type_profile FOREIGN KEY (seeker_profile_id) REFERENCES seeker_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE educations (
  id CHAR(36) PRIMARY KEY,
  seeker_profile_id CHAR(36) NOT NULL,
  level ENUM('SSC','HSC','DIPLOMA','BACHELORS','MASTERS','PHD') NOT NULL,
  institution VARCHAR(200) NOT NULL,
  board_or_university VARCHAR(200) NULL,
  group_name VARCHAR(100) NULL,
  result VARCHAR(50) NULL,
  scale VARCHAR(50) NULL,
  passing_year INT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_educations_profile FOREIGN KEY (seeker_profile_id) REFERENCES seeker_profiles(id) ON DELETE CASCADE,
  INDEX idx_educations_profile (seeker_profile_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE work_experiences (
  id CHAR(36) PRIMARY KEY,
  seeker_profile_id CHAR(36) NOT NULL,
  company VARCHAR(200) NOT NULL,
  designation VARCHAR(200) NOT NULL,
  department VARCHAR(150) NULL,
  industry VARCHAR(150) NULL,
  employment_type ENUM('FULL_TIME','PART_TIME','CONTRACT','INTERNSHIP','FREELANCE') NULL,
  location VARCHAR(150) NULL,
  start_date DATE NOT NULL,
  end_date DATE NULL,
  currently_working BOOLEAN NOT NULL DEFAULT FALSE,
  responsibilities TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_work_exp_profile FOREIGN KEY (seeker_profile_id) REFERENCES seeker_profiles(id) ON DELETE CASCADE,
  INDEX idx_work_exp_profile (seeker_profile_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE seeker_skills (
  id CHAR(36) PRIMARY KEY,
  seeker_profile_id CHAR(36) NOT NULL,
  name VARCHAR(100) NOT NULL,
  proficiency ENUM('BEGINNER','INTERMEDIATE','ADVANCED','EXPERT') NOT NULL,
  years_of_experience INT NULL,
  CONSTRAINT fk_seeker_skills_profile FOREIGN KEY (seeker_profile_id) REFERENCES seeker_profiles(id) ON DELETE CASCADE,
  UNIQUE KEY uq_seeker_skills_profile_name (seeker_profile_id, name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE language_proficiencies (
  id CHAR(36) PRIMARY KEY,
  seeker_profile_id CHAR(36) NOT NULL,
  language VARCHAR(100) NOT NULL,
  reading ENUM('BASIC','CONVERSATIONAL','FLUENT','NATIVE') NOT NULL,
  writing ENUM('BASIC','CONVERSATIONAL','FLUENT','NATIVE') NOT NULL,
  speaking ENUM('BASIC','CONVERSATIONAL','FLUENT','NATIVE') NOT NULL,
  listening ENUM('BASIC','CONVERSATIONAL','FLUENT','NATIVE') NOT NULL,
  CONSTRAINT fk_lang_prof_profile FOREIGN KEY (seeker_profile_id) REFERENCES seeker_profiles(id) ON DELETE CASCADE,
  UNIQUE KEY uq_lang_prof_profile_language (seeker_profile_id, language)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE seeker_preferred_categories (
  seeker_profile_id CHAR(36) NOT NULL,
  category_id CHAR(36) NOT NULL,
  PRIMARY KEY (seeker_profile_id, category_id),
  CONSTRAINT fk_pref_cat_profile FOREIGN KEY (seeker_profile_id) REFERENCES seeker_profiles(id) ON DELETE CASCADE,
  CONSTRAINT fk_pref_cat_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE companies (
  id CHAR(36) PRIMARY KEY,
  owner_id CHAR(36) NOT NULL UNIQUE,
  name VARCHAR(200) NOT NULL,
  logo_url VARCHAR(500) NULL,
  cover_url VARCHAR(500) NULL,
  industry VARCHAR(150) NULL,
  size VARCHAR(50) NULL,
  founded_year INT NULL,
  website VARCHAR(255) NULL,
  description TEXT NULL,
  address VARCHAR(255) NULL,
  district_id CHAR(36) NULL,
  verification_status ENUM('PENDING','VERIFIED','REJECTED') NOT NULL DEFAULT 'PENDING',
  verification_note TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_companies_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_companies_district FOREIGN KEY (district_id) REFERENCES districts(id) ON DELETE SET NULL,
  INDEX idx_companies_verification_status (verification_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE verification_documents (
  id CHAR(36) PRIMARY KEY,
  company_id CHAR(36) NOT NULL,
  doc_type VARCHAR(50) NOT NULL,
  file_url VARCHAR(500) NOT NULL,
  uploaded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_verification_docs_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  INDEX idx_verification_docs_company (company_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE jobs (
  id CHAR(36) PRIMARY KEY,
  company_id CHAR(36) NOT NULL,
  title VARCHAR(200) NOT NULL,
  slug VARCHAR(250) NOT NULL UNIQUE,
  category_id CHAR(36) NOT NULL,
  employment_type ENUM('FULL_TIME','PART_TIME','CONTRACT','INTERNSHIP','FREELANCE') NOT NULL,
  vacancy_count INT NULL,
  experience_min_years INT NULL,
  experience_max_years INT NULL,
  education_level ENUM('SSC','HSC','DIPLOMA','BACHELORS','MASTERS','PHD') NULL,
  description TEXT NOT NULL,
  responsibilities TEXT NOT NULL,
  requirements TEXT NOT NULL,
  district_id CHAR(36) NULL,
  is_remote BOOLEAN NOT NULL DEFAULT FALSE,
  salary_min INT NULL,
  salary_max INT NULL,
  salary_negotiable BOOLEAN NOT NULL DEFAULT FALSE,
  salary_period ENUM('MONTHLY','YEARLY') NOT NULL DEFAULT 'MONTHLY',
  gender_preference ENUM('MALE','FEMALE','OTHER') NULL,
  age_min INT NULL,
  age_max INT NULL,
  preference_justification TEXT NULL,
  benefits TEXT NULL,
  deadline DATETIME NOT NULL,
  status ENUM('DRAFT','PENDING','PUBLISHED','REJECTED','CLOSED','EXPIRED') NOT NULL DEFAULT 'DRAFT',
  moderation_note TEXT NULL,
  created_by_id CHAR(36) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  published_at DATETIME NULL,
  CONSTRAINT fk_jobs_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  CONSTRAINT fk_jobs_category FOREIGN KEY (category_id) REFERENCES categories(id),
  CONSTRAINT fk_jobs_district FOREIGN KEY (district_id) REFERENCES districts(id) ON DELETE SET NULL,
  CONSTRAINT fk_jobs_created_by FOREIGN KEY (created_by_id) REFERENCES users(id),
  INDEX idx_jobs_status (status),
  INDEX idx_jobs_category (category_id),
  INDEX idx_jobs_district (district_id),
  INDEX idx_jobs_employment_type (employment_type),
  INDEX idx_jobs_deadline (deadline),
  INDEX idx_jobs_published_at (published_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE applications (
  id CHAR(36) PRIMARY KEY,
  job_id CHAR(36) NOT NULL,
  seeker_profile_id CHAR(36) NOT NULL,
  cover_letter TEXT NULL,
  cv_snapshot_url VARCHAR(500) NULL,
  status ENUM('SUBMITTED','VIEWED','SHORTLISTED','MAYBE','REJECTED','WITHDRAWN') NOT NULL DEFAULT 'SUBMITTED',
  status_updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_applications_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  CONSTRAINT fk_applications_profile FOREIGN KEY (seeker_profile_id) REFERENCES seeker_profiles(id) ON DELETE CASCADE,
  UNIQUE KEY uq_applications_job_profile (job_id, seeker_profile_id),
  INDEX idx_applications_job (job_id),
  INDEX idx_applications_profile (seeker_profile_id),
  INDEX idx_applications_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE saved_jobs (
  seeker_profile_id CHAR(36) NOT NULL,
  job_id CHAR(36) NOT NULL,
  saved_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (seeker_profile_id, job_id),
  CONSTRAINT fk_saved_jobs_profile FOREIGN KEY (seeker_profile_id) REFERENCES seeker_profiles(id) ON DELETE CASCADE,
  CONSTRAINT fk_saved_jobs_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE fraud_reports (
  id CHAR(36) PRIMARY KEY,
  job_id CHAR(36) NOT NULL,
  reporter_id CHAR(36) NULL,
  reason TEXT NOT NULL,
  status ENUM('OPEN','RESOLVED','DISMISSED') NOT NULL DEFAULT 'OPEN',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_at DATETIME NULL,
  CONSTRAINT fk_fraud_reports_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  CONSTRAINT fk_fraud_reports_reporter FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_fraud_reports_job (job_id),
  INDEX idx_fraud_reports_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE audit_logs (
  id CHAR(36) PRIMARY KEY,
  admin_id CHAR(36) NOT NULL,
  action VARCHAR(100) NOT NULL,
  target_type VARCHAR(50) NOT NULL,
  target_id CHAR(36) NOT NULL,
  note TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_audit_logs_admin FOREIGN KEY (admin_id) REFERENCES users(id),
  INDEX idx_audit_logs_admin (admin_id),
  INDEX idx_audit_logs_target (target_type, target_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
