alter table crop add column active boolean not null default true;

alter table supported_language add column enabled boolean not null default true;
alter table supported_language add column speech_locale varchar(16) not null default 'en-IN';

update supported_language set speech_locale = 'hi-IN' where code = 'hi';
update supported_language set speech_locale = 'pa-IN' where code = 'pa';
update supported_language set speech_locale = 'mr-IN' where code = 'mr';
update supported_language set speech_locale = 'en-IN' where code = 'en';

create table admin_user (
    user_id uuid primary key references app_user (id),
    display_name varchar(128) not null,
    created_at timestamp not null
);

alter table document add column source_title varchar(256);
alter table document add column source_url varchar(1024);
alter table document add column source_file_key varchar(128);
alter table document add column source_file_size bigint;
alter table document add column created_by uuid references app_user (id);

alter table summary add column version integer not null default 0;
alter table summary add column ai_generated boolean not null default false;
alter table summary add column updated_at timestamp;
alter table summary add column reviewed_by uuid references app_user (id);
alter table summary add column reviewed_at timestamp;
alter table summary add column review_note varchar(1000);
alter table summary add column published_by uuid references app_user (id);
alter table summary add column published_at timestamp;
alter table summary add column published_by_name varchar(128);

create table summarization_job (
    id uuid primary key,
    document_id uuid not null references document (id),
    language_code varchar(8) not null references supported_language (code),
    status varchar(16) not null check (status in ('QUEUED', 'RUNNING', 'DONE', 'FAILED')),
    attempts integer not null,
    last_error varchar(1000),
    next_attempt_at timestamp,
    created_at timestamp not null,
    updated_at timestamp not null
);

create index summarization_job_status_idx on summarization_job (status, created_at);

create table guide_read (
    id uuid primary key,
    summary_id uuid not null references summary (id),
    user_id uuid references app_user (id),
    read_at timestamp not null
);

create index guide_read_read_at_idx on guide_read (read_at, summary_id);

create table farmer_question (
    id uuid primary key,
    user_id uuid not null references app_user (id),
    language_code varchar(8) not null references supported_language (code),
    question_text varchar(500) not null,
    normalized_text varchar(500) not null,
    asked_at timestamp not null
);

create index farmer_question_asked_idx on farmer_question (asked_at, normalized_text);

create table video (
    id uuid primary key,
    code varchar(64) not null unique,
    expert_name varchar(128) not null,
    youtube_video_id varchar(16),
    source varchar(16) not null check (source in ('LINK', 'UPLOAD')),
    upload_status varchar(16) not null check (upload_status in ('QUEUED', 'RUNNING', 'READY', 'FAILED')),
    youtube_privacy varchar(16),
    last_error varchar(1000),
    file_key varchar(128),
    status varchar(32) not null check (status in ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
    linked_document_id uuid references document (id),
    created_at timestamp not null,
    created_by uuid references app_user (id),
    published_by uuid references app_user (id),
    published_at timestamp,
    published_by_name varchar(128)
);

create table video_title (
    id uuid primary key,
    video_id uuid not null references video (id),
    language_code varchar(8) not null references supported_language (code),
    title varchar(256) not null,
    description varchar(2000) not null,
    unique (video_id, language_code)
);

create table video_crop (
    video_id uuid not null references video (id),
    crop_id uuid not null references crop (id),
    primary key (video_id, crop_id)
);

create table video_upload_job (
    id uuid primary key,
    video_id uuid not null references video (id),
    status varchar(16) not null check (status in ('QUEUED', 'RUNNING', 'DONE', 'FAILED')),
    attempts integer not null,
    last_error varchar(1000),
    next_attempt_at timestamp,
    created_at timestamp not null,
    updated_at timestamp not null
);

create index video_upload_job_status_idx on video_upload_job (status, created_at);

create table video_view (
    id uuid primary key,
    video_id uuid not null references video (id),
    user_id uuid references app_user (id),
    viewed_at timestamp not null
);

create index video_view_viewed_idx on video_view (viewed_at, video_id);
