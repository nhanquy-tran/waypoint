-- Example activities (issue #29): twelve example activities so students have
-- something to browse before partners post real activities. Every row is marked
-- is_example so nobody mistakes it for a real sign-up. Idempotent by title, so
-- running the file twice adds nothing.

insert into public.activities (title, summary, category, commitment, skills, is_example)
select 'Build a Weather Station',
       'Build and programme a small weather station to record temperature and rainfall over six weeks.',
       'technology',
       '2 hours/week for 6 weeks',
       array['electronics', 'programming', 'data logging'],
       true
where not exists (select 1 from public.activities where title = 'Build a Weather Station');

insert into public.activities (title, summary, category, commitment, skills, is_example)
select 'School App Jam',
       'Design, build and pitch a mobile app in one weekend with a team.',
       'technology',
       'one weekend',
       array['programming', 'teamwork', 'presenting'],
       true
where not exists (select 1 from public.activities where title = 'School App Jam');

insert into public.activities (title, summary, category, commitment, skills, is_example)
select 'Number Puzzles Club',
       'Tackle number puzzles and logic challenges that stretch your reasoning.',
       'academic',
       '1 hour/week',
       array['problem-solving', 'logical reasoning'],
       true
where not exists (select 1 from public.activities where title = 'Number Puzzles Club');

insert into public.activities (title, summary, category, commitment, skills, is_example)
select 'Young Reporters Desk',
       'Research, interview and edit stories for the school news desk.',
       'arts',
       '2 hours/week',
       array['writing', 'interviewing', 'editing'],
       true
where not exists (select 1 from public.activities where title = 'Young Reporters Desk');

insert into public.activities (title, summary, category, commitment, skills, is_example)
select 'Poster and Zine Studio',
       'Design posters and zines that tell stories with bold visuals.',
       'arts',
       '3 hours/week',
       array['visual design', 'storytelling'],
       true
where not exists (select 1 from public.activities where title = 'Poster and Zine Studio');

insert into public.activities (title, summary, category, commitment, skills, is_example)
select 'Riverbank Clean-up Survey',
       'Survey litter along the riverbank and record data to guide clean-up efforts.',
       'service',
       'half a day monthly',
       array['field research', 'data collection'],
       true
where not exists (select 1 from public.activities where title = 'Riverbank Clean-up Survey');

insert into public.activities (title, summary, category, commitment, skills, is_example)
select 'Reading Buddies',
       'Help younger readers build confidence with one-to-one reading sessions.',
       'service',
       '1 hour/week',
       array['teaching', 'patience', 'communication'],
       true
where not exists (select 1 from public.activities where title = 'Reading Buddies');

insert into public.activities (title, summary, category, commitment, skills, is_example)
select 'Model United Nations Prep',
       'Research countries, practise debating and negotiate resolutions as a delegate.',
       'leadership',
       '2 hours/week',
       array['public speaking', 'research', 'negotiation'],
       true
where not exists (select 1 from public.activities where title = 'Model United Nations Prep');

insert into public.activities (title, summary, category, commitment, skills, is_example)
select 'Student Council Projects',
       'Plan and run projects that improve school life for everyone.',
       'leadership',
       '2 hours/week',
       array['planning', 'teamwork', 'leadership'],
       true
where not exists (select 1 from public.activities where title = 'Student Council Projects');

insert into public.activities (title, summary, category, commitment, skills, is_example)
select 'Mini Market Day',
       'Plan a stall, set prices and sell to customers on market day.',
       'business',
       'one-day event',
       array['budgeting', 'selling', 'teamwork'],
       true
where not exists (select 1 from public.activities where title = 'Mini Market Day');

insert into public.activities (title, summary, category, commitment, skills, is_example)
select 'Lab Assistant Shadowing',
       'Shadow a lab assistant and practise safe observation and note-taking.',
       'academic',
       '2 hours/fortnight',
       array['lab safety', 'observation', 'note-taking'],
       true
where not exists (select 1 from public.activities where title = 'Lab Assistant Shadowing');

insert into public.activities (title, summary, category, commitment, skills, is_example)
select 'Five-a-side League Volunteer',
       'Help organise a five-a-side league and keep the matches fair and fun.',
       'sports',
       'weekends for a term',
       array['organisation', 'coaching', 'fair play'],
       true
where not exists (select 1 from public.activities where title = 'Five-a-side League Volunteer');
