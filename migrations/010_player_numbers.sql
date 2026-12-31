-- A short public number for each account, counted by who joined first.
-- player_id signs a browser in to its player, so it must never be shown.
ALTER TABLE csy_private.accounts ADD COLUMN player_number bigint;

UPDATE csy_private.accounts a
SET player_number = numbered.n
FROM (
    SELECT id, row_number() OVER (ORDER BY created_at, id) AS n
    FROM csy_private.accounts
) numbered
WHERE numbered.id = a.id;

CREATE SEQUENCE csy_private.accounts_player_number_seq AS bigint
    OWNED BY csy_private.accounts.player_number;
SELECT setval('csy_private.accounts_player_number_seq',
    (SELECT count(*) + 1 FROM csy_private.accounts), false);
REVOKE ALL ON SEQUENCE csy_private.accounts_player_number_seq FROM PUBLIC;

ALTER TABLE csy_private.accounts
    ALTER COLUMN player_number SET DEFAULT nextval('csy_private.accounts_player_number_seq'),
    ALTER COLUMN player_number SET NOT NULL,
    ADD CONSTRAINT accounts_player_number_key UNIQUE (player_number);
