-- Adds catalog fields missed in the initial schema: religion, encrypted NID/passport,
-- multi-district job preferences, and self-service account deactivation.

ALTER TABLE seeker_profiles
  ADD COLUMN religion VARCHAR(100) NULL AFTER nationality,
  ADD COLUMN nid_passport_encrypted TEXT NULL AFTER religion;

CREATE TABLE seeker_preferred_districts (
  seeker_profile_id CHAR(36) NOT NULL,
  district_id CHAR(36) NOT NULL,
  PRIMARY KEY (seeker_profile_id, district_id),
  CONSTRAINT fk_pref_district_profile FOREIGN KEY (seeker_profile_id) REFERENCES seeker_profiles(id) ON DELETE CASCADE,
  CONSTRAINT fk_pref_district_district FOREIGN KEY (district_id) REFERENCES districts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

ALTER TABLE users
  ADD COLUMN deactivated_at DATETIME NULL AFTER status;
