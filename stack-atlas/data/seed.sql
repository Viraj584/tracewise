BEGIN;
INSERT INTO topics VALUES (1, 'SQL joins'), (2, 'HTTP'), (3, 'Device storage');
INSERT INTO sessions(topic_id, minutes) VALUES (1, 25), (2, 15), (1, 20);
COMMIT;
