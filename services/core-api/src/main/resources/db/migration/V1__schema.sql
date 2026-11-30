create table supported_language (
    code varchar(8) primary key,
    native_name varchar(64) not null
);

create table crop (
    id uuid primary key,
    code varchar(64) not null unique
);

create table crop_name (
    id uuid primary key,
    crop_id uuid not null references crop (id),
    language_code varchar(8) not null references supported_language (code),
    name varchar(128) not null,
    unique (crop_id, language_code)
);

create table document (
    id uuid primary key,
    code varchar(64) not null unique,
    created_at timestamp not null
);

create table summary (
    id uuid primary key,
    document_id uuid not null references document (id),
    language_code varchar(8) not null references supported_language (code),
    title varchar(256) not null,
    status varchar(32) not null check (status in ('DRAFT', 'IN_REVIEW', 'PUBLISHED', 'ARCHIVED')),
    unique (document_id, language_code)
);
