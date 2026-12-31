-- Remembers who already got their starter packs, so nobody gets them twice.
CREATE TABLE csy_private.starter_pack_grants (
    account_id text PRIMARY KEY REFERENCES csy_private.accounts(id) ON DELETE CASCADE,
    packs jsonb NOT NULL,
    granted_at timestamptz NOT NULL DEFAULT now()
);

REVOKE ALL ON TABLE csy_private.starter_pack_grants FROM PUBLIC;
