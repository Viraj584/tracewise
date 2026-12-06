PRAGMA foreign_keys = ON;
CREATE TABLE topics (id INTEGER PRIMARY KEY, title TEXT NOT NULL UNIQUE);
CREATE TABLE sessions (
    id INTEGER PRIMARY KEY,
    topic_id INTEGER NOT NULL REFERENCES topics(id),
    minutes INTEGER NOT NULL CHECK (minutes BETWEEN 1 AND 1440)
);
CREATE INDEX sessions_by_topic ON sessions(topic_id);
