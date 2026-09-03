-- Cinema Club seed: picks + ratings.
-- Matches members by name in neon_auth."user" — swap to email if names aren't unique there.
-- round_number is NOT NULL so it has to be supplied: read from sheet order as
-- films 1-5 = round 1, 6-10 = round 2, 11-12 = round 3 (in progress).
-- year / held_on / tmdb_id added 2026-09-02: held_on from watch-date list,
-- tmdb_id from a TMDB search script run against year-disambiguated titles

with m as (
  select name, id from neon_auth."user"
  where name in ('Tyler', 'Sanjay', 'Jacob', 'Nate', 'Caleb')
),
new_picks as (
  insert into picks (title, director, chosen_by, round_number, year, held_on, tmdb_id)
  select v.title, v.director, m.id, v.round, v.year, v.held_on, v.tmdb_id
  from (values
    ('Oppenheimer',                                 'Christopher Nolan', 'Tyler',  1, 2023, '2025-04-15'::date, 872585),
    ('The Perks of Being a Wallflower',             'Stephen Chbosky',   'Sanjay', 1, 2012, '2025-05-18'::date, 84892),
    ('Parasite',                                    'Bong Joon Ho',      'Jacob',  1, 2019, '2025-06-30'::date, 496243),
    ('Murder on the Orient Express',                'Kenneth Branagh',   'Nate',   1, 2017, '2025-07-17'::date, 392044),
    ('Whiplash',                                    'Damien Chazelle',   'Caleb',  1, 2014, '2025-08-10'::date, 244786),
    ('Raising Arizona',                             'Coen Brothers',     'Tyler',  2, 1987, '2025-09-16'::date, 378),
    ('Barbarian',                                   'Zach Cregger',      'Jacob',  2, 2022, '2025-10-26'::date, 913290),
    ('Moonlight',                                   'Barry Jenkins',     'Sanjay', 2, 2016, '2025-12-30'::date, 376867),
    ('The Green Mile',                              'Frank Darabont',    'Nate',   2, 1999, '2026-01-29'::date, 497),
    ('Austin Powers: International Man of Mystery', 'Jay Roach',         'Caleb',  2, 1997, '2026-03-22'::date, 816),
    ('Sling Blade',                                 'Billy Bob Thornton','Nate',   3, 1996, '2026-06-23'::date, 12498),
    ('A League of Their Own',                       'Penny Marshall',    'Sanjay', 3, 1992, '2026-08-27'::date, 11287)
  ) as v(title, director, member, round, year, held_on, tmdb_id)
  join m on m.name = v.member
  returning id, title
)
insert into ratings (user_id, pick_id, rating)
select m.id, np.id, r.rating
from (values
  ('Oppenheimer',                                 'Tyler',  9.25),
  ('Oppenheimer',                                 'Sanjay', 9.00),
  ('Oppenheimer',                                 'Jacob',  9.10),
  ('Oppenheimer',                                 'Nate',   9.50),
  ('Oppenheimer',                                 'Caleb',  9.20),

  ('The Perks of Being a Wallflower',             'Tyler',  8.95),
  ('The Perks of Being a Wallflower',             'Sanjay', 9.30),
  ('The Perks of Being a Wallflower',             'Jacob',  8.80),
  ('The Perks of Being a Wallflower',             'Nate',   8.75),
  ('The Perks of Being a Wallflower',             'Caleb',  8.60),

  ('Parasite',                                    'Tyler',  9.43),
  ('Parasite',                                    'Sanjay', 9.50),
  ('Parasite',                                    'Jacob',  9.60),
  ('Parasite',                                    'Nate',   9.50),
  ('Parasite',                                    'Caleb',  9.50),

  ('Murder on the Orient Express',                'Tyler',  6.70),
  ('Murder on the Orient Express',                'Sanjay', 7.10),
  ('Murder on the Orient Express',                'Jacob',  7.40),
  ('Murder on the Orient Express',                'Nate',   9.00),
  ('Murder on the Orient Express',                'Caleb',  7.90),

  ('Whiplash',                                    'Tyler',  9.05),
  ('Whiplash',                                    'Sanjay', 9.15),
  ('Whiplash',                                    'Jacob',  9.00),
  ('Whiplash',                                    'Nate',   8.95),
  ('Whiplash',                                    'Caleb',  9.55),

  ('Raising Arizona',                             'Tyler',  8.40),
  ('Raising Arizona',                             'Sanjay', 8.52),
  ('Raising Arizona',                             'Jacob',  8.60),
  ('Raising Arizona',                             'Nate',   8.75),
  ('Raising Arizona',                             'Caleb',  8.15),

  ('Barbarian',                                   'Tyler',  8.12),
  ('Barbarian',                                   'Sanjay', 6.90),
  ('Barbarian',                                   'Jacob',  7.80),
  ('Barbarian',                                   'Nate',   6.84),
  ('Barbarian',                                   'Caleb',  7.57),

  ('Moonlight',                                   'Tyler',  8.96),
  ('Moonlight',                                   'Sanjay', 9.15),
  ('Moonlight',                                   'Jacob',  7.90),
  ('Moonlight',                                   'Nate',   9.20),
  ('Moonlight',                                   'Caleb',  8.67),

  ('The Green Mile',                              'Tyler',  8.43),
  ('The Green Mile',                              'Sanjay', 9.60),
  ('The Green Mile',                              'Jacob',  8.95),
  ('The Green Mile',                              'Nate',   9.31),
  ('The Green Mile',                              'Caleb',  9.07),

  ('Austin Powers: International Man of Mystery', 'Tyler',  7.89),
  ('Austin Powers: International Man of Mystery', 'Sanjay', 5.70),
  ('Austin Powers: International Man of Mystery', 'Jacob',  7.67),
  ('Austin Powers: International Man of Mystery', 'Nate',   7.31),
  ('Austin Powers: International Man of Mystery', 'Caleb',  7.23),

  ('Sling Blade',                                 'Tyler',  7.91),
  ('Sling Blade',                                 'Sanjay', 7.37),
  ('Sling Blade',                                 'Jacob',  8.17),
  ('Sling Blade',                                 'Nate',   7.12),
  ('Sling Blade',                                 'Caleb',  6.96),

  ('A League of Their Own',                       'Tyler',  8.78),
  ('A League of Their Own',                       'Sanjay', 9.12),
  ('A League of Their Own',                       'Jacob',  8.67),
  ('A League of Their Own',                       'Nate',   8.54),
  ('A League of Their Own',                       'Caleb',  8.88)
) as r(title, member, rating)
join new_picks np on np.title = r.title
join m on m.name = r.member;