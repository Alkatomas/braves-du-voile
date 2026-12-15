# Braves du Voile

A turn-based squad RPG in the spirit of Brave Frontier, made just for fun after the Brave Frontier disappointment of December 2026.

The heroes, worlds and story come from *Héritage du Dernier Soleil*, a French science-fiction novel series by Alkatom. The game itself is in French.

**Play it here:** https://alkatomas.github.io/braves-du-voile/

## What's inside

- **Heroes:** more than 120 heroes to summon through the Veil, from 1★ to 6★. Each one has an evolution line with HD pixel art, a Leader Skill, a Brave Burst and, from 5★, a Super Brave Burst. Skills come in 12 styles (blade, volley, hunt, rampart, healing, song, breaker…). Alternate versions of a hero get their own skills.
- **Hidden links:** some heroes fight better together, like the Pack (Kael, Alesha, Tariq, Sam and Darel) or the beta testers (Vanika, Pomme and Azylyss). Each link is revealed the first time you bring its heroes into battle together.
- **Story campaign:** 14 worlds across three acts, with HD backgrounds, story friends scaled to the zone's level, and multi-phase bosses (one health bar per phase, two or three phases depending on the boss).
- **Combat:** Sparks, elements, status effects, auto mode, ×2 speed, and a "light effects" option for smaller phones.
- **Units:** 4 squads to build and switch between, and a collection where you can lock heroes you never want to lose. Locked heroes and squad members can't be sold, fused or used up in an evolution.
- **And also:** dungeons, daily quests, a home base (the Den), seasonal events, a raid against a boss that can't die, and a codex with every hero's lore.
- **Comfort:** pick any unlocked world theme as your home music. The game pauses itself (music included) when you switch tabs or your phone goes to sleep.

## Saves and accounts

Your progress is always stored in your browser. On the GitHub Pages version you can also create an account (username and password) to save online, play on several devices, and appear on the leaderboard. You can also move a save by hand: open the settings and use **Export**, then **Import** on the other side.

## Repository layout

- `index.html`, `game.js`, `data.js`, `theme.css`: the game
- `art.js`, `eart.js`, `sdata*.js`, `sprites/`, `art/`, `bg/`, `music/`: hero, enemy and background art, and music
- `outils/`: the Python scripts used to cut and pixelate the artwork sheets into game sprites, the prompt page builder, the test scripts and the database setup script (`supabase.sql`)

## Credits

Story, characters and art direction: Alkatom.

## Notes

Online accounts only work on the GitHub Pages version. The copy hosted on claude.ai saves locally and points to GitHub Pages for online play.

This is a personal fan project with no commercial purpose. It is not affiliated with Brave Frontier or its publishers.
