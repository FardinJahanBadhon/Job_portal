import { useCallback, useEffect, useState } from "react";
import { apiFetch, apiUrl } from "../../lib/api";
import type { Category, District, SeekerProfile } from "../../lib/types";
import { CompletenessMeter } from "../../component/CompletenessMeter";
import { CvUpload } from "../../component/CvUpload";
import { PhotoUpload } from "../../component/PhotoUpload";
import { ProfileForm } from "../../component/ProfileForm";
import { PreferencesSection } from "../../component/PreferencesSection";
import { EducationSection } from "../../component/EducationSection";
import { ExperienceSection } from "../../component/ExperienceSection";
import { SkillsSection } from "../../component/SkillsSection";
import { LanguagesSection } from "../../component/LanguagesSection";
import "../../style/seeker/SeekerProfilePage.css";

export function SeekerProfilePage() {
  const [profile, setProfile] = useState<SeekerProfile | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [profileRes, categoriesRes, districtsRes] = await Promise.all([
        apiFetch("/api/profile"),
        apiFetch("/api/categories"),
        apiFetch("/api/districts"),
      ]);
      if (!profileRes.ok) {
        setError("Could not load your profile");
        return;
      }
      setProfile(await profileRes.json());
      setCategories(await categoriesRes.json());
      setDistricts(await districtsRes.json());
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial client-side fetch (needs the browser's session cookie), not derivable from props/state
    load();
  }, [load]);

  if (loading) {
    return <p>Loading your profile…</p>;
  }

  if (error || !profile) {
    return <p className="error-text">{error ?? "Profile not found"}</p>;
  }

  return (
    <div className="seeker-profile-page">
      <div className="header-row">
        <h1>My profile</h1>
        <a
          href={apiUrl("/api/profile/cv")}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary"
        >
          Download CV (PDF)
        </a>
      </div>

      <CompletenessMeter
        percentage={profile.profileCompleteness}
        missingSections={profile.missingSections}
      />

      <CvUpload profile={profile} onSaved={load} />

      <PhotoUpload photoUrl={profile.photoUrl} onUploaded={load} />

      <ProfileForm profile={profile} districts={districts} onSaved={load} />

      <PreferencesSection
        profile={profile}
        categories={categories}
        districts={districts}
        onSaved={load}
      />

      <EducationSection educations={profile.educations} onSaved={load} />
      <ExperienceSection experiences={profile.workExperiences} onSaved={load} />
      <SkillsSection skills={profile.skills} onSaved={load} />
      <LanguagesSection languages={profile.languages} onSaved={load} />
    </div>
  );
}
