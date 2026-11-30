create table user_profile (
    user_id uuid primary key references app_user (id),
    region_code varchar(32) references region (code),
    district varchar(64),
    land_acres numeric(7, 2) check (land_acres is null or land_acres > 0),
    updated_at timestamp not null
);
