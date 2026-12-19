ALTER TABLE candidate_profile
  add column country varchar(2) not null default 'US',
  add column notice_period varchar(100),
  add column accepted_locations text;