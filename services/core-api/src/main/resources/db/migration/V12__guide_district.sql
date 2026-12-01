-- A guide can be limited to one district. A district only makes sense inside a state.

alter table document add column district varchar(64);
alter table document add constraint document_district_needs_state_chk
    check (district is null or region_code is not null);
