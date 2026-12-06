CREATE TABLE photos (
  id        VARCHAR(64) PRIMARY KEY,
  title     VARCHAR(255) NOT NULL,
  category  VARCHAR(64)  NOT NULL,
  image     TEXT         NOT NULL,
  caption   TEXT,
  likes     INTEGER      DEFAULT 0,
  comments  INTEGER      DEFAULT 0,
  date      VARCHAR(64),
  igUrl     VARCHAR(512)
);
