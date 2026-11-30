create table saved_document (
    id uuid primary key,
    user_id uuid not null references app_user (id),
    document_id uuid not null references document (id),
    saved_at timestamp not null,
    unique (user_id, document_id)
);

create table reading_progress (
    id uuid primary key,
    user_id uuid not null references app_user (id),
    document_id uuid not null references document (id),
    last_section integer not null check (last_section >= 0),
    updated_at timestamp not null,
    unique (user_id, document_id)
);

create table guide_feedback (
    id uuid primary key,
    user_id uuid not null references app_user (id),
    document_id uuid not null references document (id),
    helpful boolean not null,
    created_at timestamp not null,
    unique (user_id, document_id)
);

create table guide_flag (
    id uuid primary key,
    user_id uuid not null references app_user (id),
    document_id uuid not null references document (id),
    reason varchar(500) not null,
    status varchar(16) not null check (status in ('OPEN', 'RESOLVED')),
    created_at timestamp not null
);

create index guide_flag_status_idx on guide_flag (status, created_at);
