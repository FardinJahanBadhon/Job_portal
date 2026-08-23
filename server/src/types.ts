export type Role = "SEEKER" | "EMPLOYER" | "ADMIN";
export type UserStatus = "ACTIVE" | "SUSPENDED" | "BANNED";

export type User = {
  id: string;
  email: string;
  phone: string | null;
  password_hash: string;
  role: Role;
  status: UserStatus;
  deactivated_at: string | null;
  created_at: string;
  updated_at: string;
};

export type Gender = "MALE" | "FEMALE" | "OTHER";
export type MaritalStatus = "SINGLE" | "MARRIED" | "OTHER";
export type EducationLevel = "SSC" | "HSC" | "DIPLOMA" | "BACHELORS" | "MASTERS" | "PHD";
export type ProficiencyLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT";
export type LanguageLevel = "BASIC" | "CONVERSATIONAL" | "FLUENT" | "NATIVE";
export type EmploymentType =
  | "FULL_TIME"
  | "PART_TIME"
  | "CONTRACT"
  | "INTERNSHIP"
  | "FREELANCE";

export type SeekerProfileRow = {
  id: string;
  user_id: string;
  full_name: string;
  father_name: string | null;
  mother_name: string | null;
  date_of_birth: string | null;
  gender: Gender | null;
  marital_status: MaritalStatus | null;
  nationality: string | null;
  religion: string | null;
  nid_passport_encrypted: string | null;
  alternate_phone: string | null;
  present_address: string | null;
  permanent_address: string | null;
  district_id: string | null;
  photo_url: string | null;
  cv_url: string | null;
  cv_original_name: string | null;
  headline: string | null;
  career_objective: string | null;
  expected_salary_min: number | null;
  expected_salary_max: number | null;
  salary_negotiable: number; // tinyint(1) from mysql2
  availability: string | null;
  profile_completeness: number;
  created_at: string;
  updated_at: string;
};

export type EducationRow = {
  id: string;
  seeker_profile_id: string;
  level: EducationLevel;
  institution: string;
  board_or_university: string | null;
  group_name: string | null;
  result: string | null;
  scale: string | null;
  passing_year: number | null;
};

export type WorkExperienceRow = {
  id: string;
  seeker_profile_id: string;
  company: string;
  designation: string;
  department: string | null;
  industry: string | null;
  employment_type: EmploymentType | null;
  location: string | null;
  start_date: string;
  end_date: string | null;
  currently_working: number;
  responsibilities: string | null;
};

export type SkillRow = {
  id: string;
  seeker_profile_id: string;
  name: string;
  proficiency: ProficiencyLevel;
  years_of_experience: number | null;
};

export type LanguageRow = {
  id: string;
  seeker_profile_id: string;
  language: string;
  reading: LanguageLevel;
  writing: LanguageLevel;
  speaking: LanguageLevel;
  listening: LanguageLevel;
};

export type SalaryPeriod = "MONTHLY" | "YEARLY";
export type JobStatus = "DRAFT" | "PENDING" | "PUBLISHED" | "REJECTED" | "CLOSED" | "EXPIRED";

export type JobRow = {
  id: string;
  company_id: string;
  title: string;
  slug: string;
  category_id: string;
  employment_type: EmploymentType;
  vacancy_count: number | null;
  experience_min_years: number | null;
  experience_max_years: number | null;
  education_level: EducationLevel | null;
  description: string;
  responsibilities: string;
  requirements: string;
  district_id: string | null;
  is_remote: number;
  salary_min: number | null;
  salary_max: number | null;
  salary_negotiable: number;
  salary_period: SalaryPeriod;
  gender_preference: Gender | null;
  age_min: number | null;
  age_max: number | null;
  preference_justification: string | null;
  benefits: string | null;
  deadline: string;
  status: JobStatus;
  moderation_note: string | null;
  created_by_id: string;
  created_at: string;
  updated_at: string;
  published_at: string | null;
};

export type ApplicationStatus =
  | "SUBMITTED"
  | "VIEWED"
  | "SHORTLISTED"
  | "MAYBE"
  | "REJECTED"
  | "WITHDRAWN";

export type ApplicationRow = {
  id: string;
  job_id: string;
  seeker_profile_id: string;
  cover_letter: string | null;
  cv_snapshot_url: string | null;
  status: ApplicationStatus;
  status_updated_at: string;
  applied_at: string;
};

export type FraudReportStatus = "OPEN" | "RESOLVED" | "DISMISSED";

export type FraudReportRow = {
  id: string;
  job_id: string;
  reporter_id: string | null;
  reason: string;
  status: FraudReportStatus;
  created_at: string;
  resolved_at: string | null;
};

export type AuditLogRow = {
  id: string;
  admin_id: string;
  action: string;
  target_type: string;
  target_id: string;
  note: string | null;
  created_at: string;
};
