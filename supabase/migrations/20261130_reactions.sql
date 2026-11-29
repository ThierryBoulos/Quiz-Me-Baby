-- 30 Nov (the owner's ask, 29 Nov): the room's reactions on a game's result. A phone sends a tap of a new kind,
-- 'react' ({ r: which one, k: which result }); the TV (or the phone running a game with no TV) counts four a player
-- and shows them. Nothing else changes: who may send and read actions stays as it is (the TV and the host read them).
alter table public.actions drop constraint actions_kind_check;
alter table public.actions add constraint actions_kind_check
  check (kind in ('buzz','answer','suggest','bid','count','judge','next','setup','team_name','lifeline','draft','react'));
