SELECT t.title, COALESCE(SUM(s.minutes), 0) AS total_minutes
FROM topics AS t LEFT JOIN sessions AS s ON s.topic_id = t.id
GROUP BY t.id, t.title
ORDER BY total_minutes DESC, t.title;
