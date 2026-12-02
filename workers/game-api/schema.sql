PRAGMA foreign_keys = ON;

-- Google identity is stable across devices; profile fields can be refreshed on login.
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  google_sub TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  picture TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Only a SHA-256 hash of each PortHub session token is stored.
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Rooms are shared by every PortHub game.
CREATE TABLE IF NOT EXISTS rooms (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  invite_hash TEXT NOT NULL,
  owner_user_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS room_members (
  room_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  display_name TEXT NOT NULL,
  joined_at INTEGER NOT NULL,
  PRIMARY KEY (room_id, user_id),
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Several devices can belong to one Google account.
CREATE TABLE IF NOT EXISTS user_devices (
  id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  label TEXT NOT NULL,
  platform TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (id, user_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Every game uses the same score table, separated by game, mode and device.
CREATE TABLE IF NOT EXISTS game_scores (
  room_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  device_id TEXT NOT NULL,
  game TEXT NOT NULL,
  mode TEXT NOT NULL,
  score INTEGER NOT NULL DEFAULT 0,
  max_tile INTEGER NOT NULL DEFAULT 0,
  board_total INTEGER NOT NULL DEFAULT 0,
  board_rows INTEGER NOT NULL DEFAULT 0,
  board_cols INTEGER NOT NULL DEFAULT 0,
  lives INTEGER NOT NULL DEFAULT 0,
  used_lives INTEGER NOT NULL DEFAULT 0,
  moves INTEGER NOT NULL DEFAULT 0,
  active_ms INTEGER NOT NULL DEFAULT 0,
  run_id TEXT NOT NULL DEFAULT '',
  review_until INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'playing',
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (room_id, user_id, device_id, game, mode),
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Runs belong to players. A room only shows its members' best run.
CREATE TABLE IF NOT EXISTS game_runs (
  id TEXT NOT NULL,user_id TEXT NOT NULL,device_id TEXT NOT NULL,device_label TEXT NOT NULL DEFAULT '',
  game TEXT NOT NULL,mode TEXT NOT NULL,state_json TEXT NOT NULL DEFAULT '',revision INTEGER NOT NULL DEFAULT 0,
  score INTEGER NOT NULL DEFAULT 0,max_tile INTEGER NOT NULL DEFAULT 0,rebirths INTEGER NOT NULL DEFAULT 0,
  board_total INTEGER NOT NULL DEFAULT 0,board_rows INTEGER NOT NULL DEFAULT 0,board_cols INTEGER NOT NULL DEFAULT 0,
  lives INTEGER NOT NULL DEFAULT 0,used_lives INTEGER NOT NULL DEFAULT 0,moves INTEGER NOT NULL DEFAULT 0,
  active_ms INTEGER NOT NULL DEFAULT 0,review_until INTEGER NOT NULL DEFAULT 0,status TEXT NOT NULL DEFAULT 'playing',
  created_at INTEGER NOT NULL,last_checkpoint_at INTEGER NOT NULL,updated_at INTEGER NOT NULL,
  PRIMARY KEY (id,user_id),FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS room_invites (
  token_hash TEXT PRIMARY KEY,room_id TEXT NOT NULL,created_by TEXT NOT NULL,created_at INTEGER NOT NULL,expires_at INTEGER NOT NULL,
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS room_bans (
  room_id TEXT NOT NULL,user_id TEXT NOT NULL,banned_by TEXT NOT NULL,created_at INTEGER NOT NULL,
  PRIMARY KEY (room_id,user_id),FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);
CREATE INDEX IF NOT EXISTS scores_room_game ON game_scores(room_id, game, mode, score DESC);
CREATE INDEX IF NOT EXISTS runs_user_game ON game_runs(user_id,game,mode,updated_at DESC);
CREATE INDEX IF NOT EXISTS runs_game_score ON game_runs(game,mode,score DESC);
CREATE INDEX IF NOT EXISTS members_user ON room_members(user_id,joined_at DESC);
CREATE INDEX IF NOT EXISTS invites_room ON room_invites(room_id,expires_at);

CREATE TABLE IF NOT EXISTS mosdoku_completions (
 user_id TEXT NOT NULL,level INTEGER NOT NULL,mode TEXT NOT NULL,errors INTEGER NOT NULL,completed_at INTEGER NOT NULL,
 PRIMARY KEY(user_id,level,mode),FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS mosdoku_level_stats ON mosdoku_completions(level,mode,errors);

CREATE TABLE IF NOT EXISTS mosdoku_times (
 user_id TEXT NOT NULL,level INTEGER NOT NULL,mode TEXT NOT NULL,best_ms INTEGER NOT NULL,best_errors INTEGER NOT NULL,perfect_ms INTEGER,updated_at INTEGER NOT NULL,
 PRIMARY KEY(user_id,level,mode),FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS mosdoku_time_board ON mosdoku_times(level,mode,best_ms);
CREATE TABLE IF NOT EXISTS guest_players (
 id TEXT PRIMARY KEY, token_hash TEXT NOT NULL UNIQUE, name TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS guest_results (
 player_id TEXT NOT NULL, game TEXT NOT NULL, mode TEXT NOT NULL, level INTEGER NOT NULL DEFAULT 0,
 score INTEGER NOT NULL, errors INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL,
 PRIMARY KEY(player_id,game,mode,level), FOREIGN KEY(player_id) REFERENCES guest_players(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS guest_results_updated ON guest_results(updated_at DESC);
