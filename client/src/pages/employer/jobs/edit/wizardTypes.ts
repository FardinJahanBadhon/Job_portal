import type { Job } from "../../../../lib/types";

export type JobFormState = {
  title: string;
  categoryId: string;
  employmentType: string;
  vacancyCount: string;
  districtId: string;
  isRemote: boolean;
  deadline: string;
  experienceMinYears: string;
  experienceMaxYears: string;
  educationLevel: string;
  description: string;
  responsibilities: string;
  requirements: string;
  salaryMin: string;
  salaryMax: string;
  salaryNegotiable: boolean;
  salaryPeriod: string;
  benefits: string;
  genderPreference: string;
  ageMin: string;
  ageMax: string;
  preferenceJustification: string;
};

export function jobToFormState(job: Job): JobFormState {
  return {
    title: job.title,
    categoryId: job.categoryId,
    employmentType: job.employmentType,
    vacancyCount: job.vacancyCount?.toString() ?? "",
    districtId: job.districtId ?? "",
    isRemote: job.isRemote,
    deadline: job.deadline ? job.deadline.slice(0, 10) : "",
    experienceMinYears: job.experienceMinYears?.toString() ?? "",
    experienceMaxYears: job.experienceMaxYears?.toString() ?? "",
    educationLevel: job.educationLevel ?? "",
    description: job.description,
    responsibilities: job.responsibilities,
    requirements: job.requirements,
    salaryMin: job.salaryMin?.toString() ?? "",
    salaryMax: job.salaryMax?.toString() ?? "",
    salaryNegotiable: job.salaryNegotiable,
    salaryPeriod: job.salaryPeriod,
    benefits: job.benefits ?? "",
    genderPreference: job.genderPreference ?? "",
    ageMin: job.ageMin?.toString() ?? "",
    ageMax: job.ageMax?.toString() ?? "",
    preferenceJustification: job.preferenceJustification ?? "",
  };
}

export function formStateToPayload(form: JobFormState) {
  return {
    title: form.title,
    categoryId: form.categoryId,
    employmentType: form.employmentType,
    vacancyCount: form.vacancyCount ? Number(form.vacancyCount) : null,
    districtId: form.districtId || null,
    isRemote: form.isRemote,
    deadline: form.deadline,
    experienceMinYears: form.experienceMinYears ? Number(form.experienceMinYears) : null,
    experienceMaxYears: form.experienceMaxYears ? Number(form.experienceMaxYears) : null,
    educationLevel: form.educationLevel || null,
    description: form.description,
    responsibilities: form.responsibilities,
    requirements: form.requirements,
    salaryMin: form.salaryMin ? Number(form.salaryMin) : null,
    salaryMax: form.salaryMax ? Number(form.salaryMax) : null,
    salaryNegotiable: form.salaryNegotiable,
    salaryPeriod: form.salaryPeriod,
    benefits: form.benefits || null,
    genderPreference: form.genderPreference || null,
    ageMin: form.ageMin ? Number(form.ageMin) : null,
    ageMax: form.ageMax ? Number(form.ageMax) : null,
    preferenceJustification: form.preferenceJustification || null,
  };
}
