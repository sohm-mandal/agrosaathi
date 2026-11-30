create table region (
    code varchar(32) primary key,
    name varchar(64) not null
);

create table crop_task (
    id uuid primary key,
    crop_id uuid not null references crop (id),
    region_code varchar(32) not null references region (code),
    task_type varchar(16) not null check (task_type in ('SOWING', 'IRRIGATION', 'FERTILISER')),
    start_month integer not null check (start_month between 1 and 12),
    end_month integer not null check (end_month between 1 and 12)
);

create index crop_task_region_crop_idx on crop_task (region_code, crop_id);

create table helpline (
    id uuid primary key,
    region_code varchar(32) references region (code),
    phone varchar(20) not null
);

create table helpline_name (
    id uuid primary key,
    helpline_id uuid not null references helpline (id),
    language_code varchar(8) not null references supported_language (code),
    name varchar(128) not null,
    unique (helpline_id, language_code)
);
