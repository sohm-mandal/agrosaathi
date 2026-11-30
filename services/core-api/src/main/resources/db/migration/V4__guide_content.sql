create table summary_section (
    id uuid primary key,
    summary_id uuid not null references summary (id),
    sort_order integer not null,
    heading varchar(256) not null,
    body varchar(8000) not null,
    unique (summary_id, sort_order)
);
