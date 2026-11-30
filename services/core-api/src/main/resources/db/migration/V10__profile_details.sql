alter table user_profile add column first_name varchar(64);
alter table user_profile add column last_name varchar(64);
alter table user_profile add column date_of_birth date;
alter table user_profile add column details_completed boolean not null default false;
