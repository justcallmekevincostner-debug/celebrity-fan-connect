# Kevin Costner Career & Fan Guide

An independent informational and fan website about Kevin Costner's film, television and music career.

## Live website

https://justcallmekevincostner-debug.github.io/celebrity-fan-connect/

## Important identity notice

This is not Kevin Costner's official website, management office, talent agency, publicist, booking representative or personal channel. It is not operated by, affiliated with, authorized by, or endorsed by Kevin Costner or his representatives. It does not provide private access, meetings, direct messages or celebrity contact.

## Project status

Static responsive website hosted with GitHub Pages. It includes a career overview, selected filmography, fan discussion prompts, representation-information notice, community guidelines and privacy notice.

## Sources

Career information is linked to established reference sources including the American Film Institute Catalog, the Television Academy, Biography.com and Apple TV. Selected credits are not intended to be exhaustive. Representation details are not claimed unless independently confirmed by an official source.

## Run locally

Open `index.html` in a browser. Pages load Google Fonts over the internet; system fallbacks are included.

## Files

- `index.html` — overview and career introduction
- `filmography.html` — selected film and television credits with reference links
- `representation.html` — transparency about management and professional inquiries
- `community.html` — fan discussion prompts (not a live chat service)
- `guidelines.html` — community safety guidelines
- `privacy.html` — current static-site privacy notice
- `styles.css` — responsive black-and-gold styling
- `app.js` — mobile navigation and footer year
- `.github/workflows/pages.yml` — GitHub Pages deployment

## Not included

There is no account system, member directory, direct messaging, live chat backend, database or payment processing. Do not collect payment details, bank credentials, card security codes, verification codes, or cryptocurrency wallet secrets.

## Supabase admin setup (not yet activated)

1. Create a Supabase project.
2. In the Supabase SQL Editor, run `supabase/schema.sql`.
3. Create your own administrator account under Authentication > Users. Keep public sign-ups disabled.
4. Copy that account's user UUID and use the final INSERT example in the SQL file to add it to `public.admin_users`.
5. Copy the project URL and anon/publishable key into `supabase-config.js`. These are browser-safe public project settings; never use the service_role or secret key in frontend code.
6. In Authentication settings, configure the site URL and redirect URL for your GitHub Pages domain.
7. Open `/admin.html` on the live site and sign in.

The admin dashboard currently supports article drafts, publishing, editing and deletion, plus viewing fan submissions. The submission table has no public submission form wired up yet. Review Supabase RLS policies before enabling any public form. Keep administrator credentials private and do not share passwords or secret keys in chat.
