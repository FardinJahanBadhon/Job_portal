-- Lets a seeker upload their own CV file (PDF/Word) to attach to their profile.

ALTER TABLE seeker_profiles
  ADD COLUMN cv_url VARCHAR(500) NULL AFTER photo_url,
  ADD COLUMN cv_original_name VARCHAR(255) NULL AFTER cv_url;
