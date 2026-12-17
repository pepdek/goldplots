-- Wording above the name ("Presented to" / "In honor of" / "In memory of")
-- and an optional date printed on the certificate.
ALTER TABLE orders ADD COLUMN dedication TEXT NOT NULL DEFAULT 'presented' CHECK (dedication IN ('presented', 'honor', 'memory'));
ALTER TABLE orders ADD COLUMN commemorated_date TEXT;
