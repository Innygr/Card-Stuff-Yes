-- When each account last took its free pack.
CREATE TABLE csy_private.free_pack_claims (
    account_id text PRIMARY KEY REFERENCES csy_private.accounts(id) ON DELETE CASCADE,
    claimed_at timestamptz NOT NULL DEFAULT now()
);

REVOKE ALL ON TABLE csy_private.free_pack_claims FROM PUBLIC;
