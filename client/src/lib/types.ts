export type Category = { id: string; name: string; slug: string; parent_id: string | null };
export type District = { id: string; name: string; division: string };

export type Education = {
  id: string;
  level: string;
  institution: string;
  boardOrUniversity: string | null;
  groupName: string | null;
  result: string | null;
  scale: string | null;
  passingYear: number | null;
};

export type WorkExperience = {
  id: string;
  company: string;
  designation: string;
  department: string | null;
  industry: string | null;
  employmentType: string | null;
  location: string | null;
  startDate: string;
  endDate: string | null;
  currentlyWorking: boolean;
  responsibilities: string | null;
};

export type Skill = {
  id: string;
  name: string;
  proficiency: string;
  yearsOfExperience: number | null;
};

export type Language = {
  id: string;
  language: string;
  reading: string;
  writing: string;
  speaking: string;
  listening: string;
};

export type SeekerProfile = {
  id: string;
  fullName: string;
  fatherName: string | null;
  motherName: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  maritalStatus: string | null;
  nationality: string | null;
  religion: string | null;
  hasNidPassport: boolean;
  nidPassportMasked: string | null;
  alternatePhone: string | null;
  presentAddress: string | null;
  permanentAddress: string | null;
  districtId: string | null;
  photoUrl: string | null;
  cvUrl: string | null;
  cvOriginalName: string | null;
  headline: string | null;
  careerObjective: string | null;
  expectedSalaryMin: number | null;
  expectedSalaryMax: number | null;
  salaryNegotiable: boolean;
  availability: string | null;
  profileCompleteness: number;
  missingSections: string[];
  preferredEmploymentTypes: string[];
  preferredCategoryIds: string[];
  preferredDistrictIds: string[];
  educations: Education[];
  workExperiences: WorkExperience[];
  skills: Skill[];
  languages: Language[];
};

export type VerificationDocument = { id: string; docType: string; fileUrl: string; uploadedAt: string };

export type Company = {
  id: string;
  name: string;
  logoUrl: string | null;
  coverUrl: string | null;
  industry: string | null;
  size: string | null;
  foundedYear: number | null;
  website: string | null;
  description: string | null;
  address: string | null;
  districtId: string | null;
  verificationStatus: "PENDING" | "VERIFIED" | "REJECTED";
  verificationNote: string | null;
  documents: VerificationDocument[];
};

export type JobStatus = "DRAFT" | "PENDING" | "PUBLISHED" | "REJECTED" | "CLOSED" | "EXPIRED";

export type Job = {
  id: string;
  title: string;
  slug: string;
  categoryId: string;
  employmentType: string;
  vacancyCount: number | null;
  experienceMinYears: number | null;
  experienceMaxYears: number | null;
  educationLevel: string | null;
  description: string;
  responsibilities: string;
  requirements: string;
  districtId: string | null;
  isRemote: boolean;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryNegotiable: boolean;
  salaryPeriod: string;
  genderPreference: string | null;
  ageMin: number | null;
  ageMax: number | null;
  preferenceJustification: string | null;
  benefits: string | null;
  deadline: string;
  status: JobStatus;
  moderationNote: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
};

export type PublicJob = {
  id: string;
  title: string;
  slug: string;
  companyId: string;
  companyName: string;
  companyLogoUrl: string | null;
  categoryId: string;
  employmentType: string;
  vacancyCount: number | null;
  experienceMinYears: number | null;
  experienceMaxYears: number | null;
  educationLevel: string | null;
  description: string;
  responsibilities: string;
  requirements: string;
  districtId: string | null;
  isRemote: boolean;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryNegotiable: boolean;
  salaryPeriod: string;
  genderPreference: string | null;
  ageMin: number | null;
  ageMax: number | null;
  preferenceJustification: string | null;
  benefits: string | null;
  deadline: string;
  publishedAt: string | null;
};

export type JobSearchResult = {
  jobs: PublicJob[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type PublicCompany = {
  id: string;
  name: string;
  logoUrl: string | null;
  coverUrl: string | null;
  industry: string | null;
  size: string | null;
  foundedYear: number | null;
  website: string | null;
  description: string | null;
  address: string | null;
  districtId: string | null;
  verificationStatus: "PENDING" | "VERIFIED" | "REJECTED";
  activeJobs: { id: string; title: string; slug: string; employmentType: string; deadline: string }[];
};

export type Application = {
  id: string;
  jobId: string;
  jobTitle: string;
  jobSlug: string;
  jobStatus: string;
  companyName: string;
  coverLetter: string | null;
  cvSnapshotUrl: string | null;
  status: "SUBMITTED" | "VIEWED" | "SHORTLISTED" | "MAYBE" | "REJECTED" | "WITHDRAWN";
  statusUpdatedAt: string;
  appliedAt: string;
};

export type SavedJobItem = {
  id: string;
  title: string;
  slug: string;
  companyName: string;
  companyLogoUrl: string | null;
  employmentType: string;
  deadline: string;
  status: string;
  savedAt: string;
};

export type Applicant = {
  id: string;
  seekerProfileId: string;
  fullName: string;
  headline: string | null;
  photoUrl: string | null;
  districtId: string | null;
  email: string;
  totalExperienceYears: number;
  status: Application["status"];
  coverLetter: string | null;
  appliedAt: string;
  statusUpdatedAt: string;
};

export type AdminJob = {
  id: string;
  title: string;
  slug: string;
  companyName: string;
  status: JobStatus;
  moderationNote: string | null;
  deadline: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  flagged: boolean;
  flagReasons: string[];
};

export type AdminCompany = {
  id: string;
  name: string;
  industry: string | null;
  website: string | null;
  verificationStatus: "PENDING" | "VERIFIED" | "REJECTED";
  verificationNote: string | null;
  createdAt: string;
  documents: VerificationDocument[];
};

export type AdminFraudReport = {
  id: string;
  jobId: string;
  jobTitle: string;
  jobSlug: string;
  companyName: string;
  reason: string;
  status: "OPEN" | "RESOLVED" | "DISMISSED";
  createdAt: string;
  resolvedAt: string | null;
};

export type AdminUser = {
  id: string;
  email: string;
  phone: string | null;
  role: "SEEKER" | "EMPLOYER" | "ADMIN";
  status: "ACTIVE" | "SUSPENDED" | "BANNED";
  deactivatedAt: string | null;
  createdAt: string;
};

export type AdminDashboard = {
  signups: { today: number; week: number; month: number };
  applications: { today: number; week: number; month: number };
  activeJobs: number;
  pendingJobModeration: number;
  pendingCompanyVerification: number;
  openFraudReports: number;
  totalUsers: number;
  activeUsers: number;
  applicationsByMonth: { month: string; count: number }[];
  jobsByCategory: { categoryName: string; count: number }[];
  topJobs: {
    id: string;
    title: string;
    slug: string;
    companyName: string;
    applicantCount: number;
  }[];
  recentApplications: {
    id: string;
    seekerName: string;
    jobTitle: string;
    companyName: string;
    status: "SUBMITTED" | "VIEWED" | "SHORTLISTED" | "MAYBE" | "REJECTED" | "WITHDRAWN";
    appliedAt: string;
  }[];
  signupsWeekChangePct: number | null;
  applicationsMonthChangePct: number | null;
};

export type AuditLogEntry = {
  id: string;
  adminEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  note: string | null;
  createdAt: string;
};

export const EMPLOYMENT_TYPES = [
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "INTERNSHIP",
  "FREELANCE",
] as const;

export const EDUCATION_LEVELS = ["SSC", "HSC", "DIPLOMA", "BACHELORS", "MASTERS", "PHD"] as const;

export const PROFICIENCY_LEVELS = ["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"] as const;

export const LANGUAGE_LEVELS = ["BASIC", "CONVERSATIONAL", "FLUENT", "NATIVE"] as const;

export const GENDERS = ["MALE", "FEMALE", "OTHER"] as const;

export const MARITAL_STATUSES = ["SINGLE", "MARRIED", "OTHER"] as const;

export function formatEnumLabel(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
}
