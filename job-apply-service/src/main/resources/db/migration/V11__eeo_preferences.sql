ALTER TABLE candidate_profile
  add column eeo_gender varchar(40),
  add column eeo_race varchar(60),
  add column eeo_veteran varchar(60),
  add column eeo_disability varchar(60);