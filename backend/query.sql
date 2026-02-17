-- create user if not exists (if it already exists, skip create and just ALTER)
CREATE USER admin WITH PASSWORD '123456';

-- make admin the owner (recommended)
ALTER DATABASE sportsgear_db OWNER TO admin;

-- grant privileges
GRANT ALL PRIVILEGES ON DATABASE sportsgear_db TO admin;
