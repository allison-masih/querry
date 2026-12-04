CREATE TABLE IF NOT EXISTS study_questions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 owner_uid text NOT NULL, author text NOT NULL, subject text NOT NULL,
 title text NOT NULL, body text NOT NULL, resolved boolean NOT NULL DEFAULT false,
 replies jsonb NOT NULL DEFAULT '[]', created_at timestamptz NOT NULL DEFAULT now()
);
