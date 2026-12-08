# Chuting Depot (Shooting-App)

Read `.claude/skills/chuting-depot-qc/SKILL.md` (the house rules) and `SESSION_HANDOVER.md` before changing the app, and
`BOOK_NOTES.md` (what *Practical Shooting Training* says, page by page) before designing coaching, hit reading, standards or Skills.

The user's top rule is uniformity. Before building anything, find the existing builds that do the same kind of thing (matched by
how they are scored, what is chosen and what is shown, not by section), copy their layout, scoring flow, option controls and
wording, and say in the reply which build you copied. Single choices use the shared `Dropdown` (`src/components/Ui.tsx`); pills
are tags only. Entries with more than one string are scored string by string, like the Standards.

The user is new to programming: define jargon, do the code work yourself, and ask them only for physical tasks and approvals.
