import { Router } from "express";
import { getCompanyById } from "../repositories/companies.js";
import { expireOverdueJobs, listJobsByCompany } from "../repositories/jobs.js";

export const publicCompanyRouter = Router();

publicCompanyRouter.get("/:id", async (req, res) => {
  const company = await getCompanyById(req.params.id as string);
  if (!company) {
    res.status(404).json({ error: "Company not found" });
    return;
  }

  await expireOverdueJobs();
  const jobs = await listJobsByCompany(company.id, "PUBLISHED");

  res.json({
    id: company.id,
    name: company.name,
    logoUrl: company.logo_url,
    coverUrl: company.cover_url,
    industry: company.industry,
    size: company.size,
    foundedYear: company.founded_year,
    website: company.website,
    description: company.description,
    address: company.address,
    districtId: company.district_id,
    verificationStatus: company.verification_status,
    activeJobs: jobs.map((j) => ({
      id: j.id,
      title: j.title,
      slug: j.slug,
      employmentType: j.employment_type,
      deadline: j.deadline,
    })),
  });
});
