import "dotenv/config";
import { randomUUID } from "node:crypto";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";

const DIVISIONS: Record<string, string[]> = {
  Dhaka: ["Dhaka", "Gazipur", "Narayanganj", "Tangail"],
  Chattogram: ["Chattogram", "Cox's Bazar", "Comilla"],
  Khulna: ["Khulna", "Jessore"],
  Rajshahi: ["Rajshahi", "Bogura"],
  Sylhet: ["Sylhet"],
  Barishal: ["Barishal"],
  Rangpur: ["Rangpur"],
  Mymensingh: ["Mymensingh"],
};

const CATEGORIES = [
  "Information Technology",
  "Accounting & Finance",
  "Sales & Marketing",
  "Human Resources",
  "Engineering",
  "Customer Service",
  "Healthcare",
  "Education & Training",
  "Administration",
  "Design & Creative",
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

type DemoJob = {
  title: string;
  category: string;
  district: string | null;
  isRemote: boolean;
  employmentType: "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERNSHIP" | "FREELANCE";
  educationLevel: "SSC" | "HSC" | "DIPLOMA" | "BACHELORS" | "MASTERS" | "PHD";
  experienceMinYears: number;
  experienceMaxYears: number | null;
  salaryMin: number;
  salaryMax: number;
  description: string;
  responsibilities: string;
  requirements: string;
};

type DemoCompany = {
  name: string;
  email: string;
  industry: string;
  size: string;
  description: string;
  district: string;
  jobs: DemoJob[];
};

const DEMO_COMPANIES: DemoCompany[] = [
  {
    name: "Bengal Software Ltd",
    email: "hr@bengalsoftware.demo",
    industry: "Information Technology",
    size: "51-200",
    description: "A Dhaka-based product company building fintech and logistics software for South Asian markets.",
    district: "Dhaka",
    jobs: [
      {
        title: "Senior Software Engineer",
        category: "Information Technology",
        district: "Dhaka",
        isRemote: false,
        employmentType: "FULL_TIME",
        educationLevel: "BACHELORS",
        experienceMinYears: 3,
        experienceMaxYears: 6,
        salaryMin: 70000,
        salaryMax: 120000,
        description: "Own backend services for our core payments platform, used by millions of transactions monthly.",
        responsibilities: "Design and implement REST APIs. Review code and mentor junior engineers. Participate in on-call rotation.",
        requirements: "3+ years with Node.js or similar. Strong SQL fundamentals. Experience with distributed systems is a plus.",
      },
      {
        title: "Junior Frontend Developer",
        category: "Information Technology",
        district: "Dhaka",
        isRemote: true,
        employmentType: "FULL_TIME",
        educationLevel: "BACHELORS",
        experienceMinYears: 0,
        experienceMaxYears: 2,
        salaryMin: 30000,
        salaryMax: 45000,
        description: "Join our web team building dashboards used by our merchant partners.",
        responsibilities: "Implement UI from Figma designs. Write tests. Collaborate with backend engineers on API contracts.",
        requirements: "Comfortable with React and TypeScript. A portfolio or GitHub profile is helpful.",
      },
    ],
  },
  {
    name: "Padma Finance Group",
    email: "careers@padmafinance.demo",
    industry: "Accounting & Finance",
    size: "201-500",
    description: "A regional financial services group offering SME lending and advisory services across Bangladesh.",
    district: "Chattogram",
    jobs: [
      {
        title: "Accounts Officer",
        category: "Accounting & Finance",
        district: "Chattogram",
        isRemote: false,
        employmentType: "FULL_TIME",
        educationLevel: "BACHELORS",
        experienceMinYears: 1,
        experienceMaxYears: 3,
        salaryMin: 25000,
        salaryMax: 35000,
        description: "Support the finance team with day-to-day bookkeeping and reconciliation for our branch network.",
        responsibilities: "Maintain ledgers. Prepare monthly reconciliations. Assist with audit preparation.",
        requirements: "BBA/BCom in Accounting. Familiarity with Tally or similar accounting software.",
      },
      {
        title: "Internal Auditor",
        category: "Accounting & Finance",
        district: "Dhaka",
        isRemote: false,
        employmentType: "FULL_TIME",
        educationLevel: "MASTERS",
        experienceMinYears: 4,
        experienceMaxYears: 8,
        salaryMin: 60000,
        salaryMax: 90000,
        description: "Lead internal audit engagements across our branch and head office operations.",
        responsibilities: "Plan and execute audit programs. Report findings to the audit committee. Track remediation.",
        requirements: "CA/ACCA part-qualified or equivalent. Experience in banking or NBFI audit preferred.",
      },
    ],
  },
  {
    name: "Green Delta Marketing",
    email: "jobs@greendeltamarketing.demo",
    industry: "Sales & Marketing",
    size: "11-50",
    description: "A full-service marketing agency working with FMCG and telecom brands across Bangladesh.",
    district: "Dhaka",
    jobs: [
      {
        title: "Marketing Executive",
        category: "Sales & Marketing",
        district: "Dhaka",
        isRemote: false,
        employmentType: "FULL_TIME",
        educationLevel: "BACHELORS",
        experienceMinYears: 1,
        experienceMaxYears: 3,
        salaryMin: 28000,
        salaryMax: 40000,
        description: "Plan and execute campaigns for our retail and telecom clients.",
        responsibilities: "Coordinate with creative and media teams. Track campaign performance. Manage vendor relationships.",
        requirements: "BBA in Marketing. Strong communication skills in Bangla and English.",
      },
      {
        title: "Digital Marketing Intern",
        category: "Sales & Marketing",
        district: null,
        isRemote: true,
        employmentType: "INTERNSHIP",
        educationLevel: "HSC",
        experienceMinYears: 0,
        experienceMaxYears: null,
        salaryMin: 8000,
        salaryMax: 12000,
        description: "A 3-month internship supporting our social media and content team.",
        responsibilities: "Draft social posts. Assist with campaign reporting. Research competitor content.",
        requirements: "Currently enrolled in or recently completed a bachelor's program. Active on social media.",
      },
    ],
  },
];

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set in .env");
  }

  const connection = await mysql.createConnection({ uri: databaseUrl });

  const [existingDistricts] = await connection.query<mysql.RowDataPacket[]>(
    "SELECT COUNT(*) as count FROM districts",
  );
  if (existingDistricts[0].count === 0) {
    for (const [division, districts] of Object.entries(DIVISIONS)) {
      for (const name of districts) {
        await connection.query(
          "INSERT INTO districts (id, name, division) VALUES (?, ?, ?)",
          [randomUUID(), name, division],
        );
      }
    }
    console.log("Seeded districts.");
  } else {
    console.log("Districts already seeded, skipping.");
  }

  const [existingCategories] = await connection.query<mysql.RowDataPacket[]>(
    "SELECT COUNT(*) as count FROM categories",
  );
  if (existingCategories[0].count === 0) {
    for (const name of CATEGORIES) {
      await connection.query(
        "INSERT INTO categories (id, name, slug) VALUES (?, ?, ?)",
        [randomUUID(), name, slugify(name.replace(/&/g, "and"))],
      );
    }
    console.log("Seeded categories.");
  } else {
    console.log("Categories already seeded, skipping.");
  }

  const [existingAdmins] = await connection.query<mysql.RowDataPacket[]>(
    "SELECT COUNT(*) as count FROM users WHERE role = 'ADMIN'",
  );
  if (existingAdmins[0].count === 0) {
    const email = process.env.ADMIN_EMAIL ?? "admin@jobportal.local";
    const password = process.env.ADMIN_PASSWORD ?? "changeme123";
    const passwordHash = await bcrypt.hash(password, 12);
    await connection.query(
      "INSERT INTO users (id, email, password_hash, role) VALUES (?, ?, ?, 'ADMIN')",
      [randomUUID(), email, passwordHash],
    );
    console.log(`Seeded admin account: ${email} / ${password} — change this password after first login.`);
  } else {
    console.log("Admin account already exists, skipping.");
  }

  const [existingDemoJobs] = await connection.query<mysql.RowDataPacket[]>(
    "SELECT COUNT(*) as count FROM jobs WHERE slug LIKE '%-demo-%'",
  );
  if (existingDemoJobs[0].count === 0) {
    const [categoryRows] = await connection.query<mysql.RowDataPacket[]>(
      "SELECT id, name FROM categories",
    );
    const categoryIdByName = new Map(categoryRows.map((r) => [r.name as string, r.id as string]));

    const [districtRows] = await connection.query<mysql.RowDataPacket[]>(
      "SELECT id, name FROM districts",
    );
    const districtIdByName = new Map(districtRows.map((r) => [r.name as string, r.id as string]));

    const demoPassword = process.env.DEMO_EMPLOYER_PASSWORD ?? "demopass123";
    const demoPasswordHash = await bcrypt.hash(demoPassword, 12);

    let jobCount = 0;
    for (const company of DEMO_COMPANIES) {
      const userId = randomUUID();
      await connection.query(
        "INSERT INTO users (id, email, password_hash, role) VALUES (?, ?, ?, 'EMPLOYER')",
        [userId, company.email, demoPasswordHash],
      );

      const companyId = randomUUID();
      await connection.query(
        `INSERT INTO companies
          (id, owner_id, name, industry, size, description, district_id, verification_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'VERIFIED')`,
        [
          companyId,
          userId,
          company.name,
          company.industry,
          company.size,
          company.description,
          districtIdByName.get(company.district) ?? null,
        ],
      );

      for (const job of company.jobs) {
        const slug = `${slugify(job.title)}-demo-${slugify(company.name)}`;
        await connection.query(
          `INSERT INTO jobs
            (id, company_id, title, slug, category_id, employment_type, experience_min_years,
             experience_max_years, education_level, description, responsibilities, requirements,
             district_id, is_remote, salary_min, salary_max, salary_negotiable, salary_period,
             deadline, status, created_by_id, published_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'MONTHLY',
             DATE_ADD(NOW(), INTERVAL 45 DAY), 'PUBLISHED', ?, NOW())`,
          [
            randomUUID(),
            companyId,
            job.title,
            slug,
            categoryIdByName.get(job.category),
            job.employmentType,
            job.experienceMinYears,
            job.experienceMaxYears,
            job.educationLevel,
            job.description,
            job.responsibilities,
            job.requirements,
            job.district ? (districtIdByName.get(job.district) ?? null) : null,
            job.isRemote,
            job.salaryMin,
            job.salaryMax,
            true,
            userId,
          ],
        );
        jobCount++;
      }
      console.log(`Seeded demo company "${company.name}" (${company.email} / ${demoPassword}) with ${company.jobs.length} job(s).`);
    }
    console.log(`Seeded ${jobCount} demo job(s) total.`);
  } else {
    console.log("Demo jobs already seeded, skipping.");
  }

  await connection.end();
}

main().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});
