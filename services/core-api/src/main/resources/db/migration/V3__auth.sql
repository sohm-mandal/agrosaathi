create table app_user (
    id uuid primary key,
    phone varchar(16) not null unique,
    created_at timestamp not null
);

create table otp_challenge (
    id uuid primary key,
    phone varchar(16) not null,
    code_hash varchar(64) not null,
    created_at timestamp not null,
    expires_at timestamp not null,
    attempts integer not null,
    consumed boolean not null
);

create index otp_challenge_phone_created_idx on otp_challenge (phone, created_at);

create table auth_session (
    id uuid primary key,
    user_id uuid not null references app_user (id),
    token_hash varchar(64) not null unique,
    created_at timestamp not null,
    expires_at timestamp not null
);
