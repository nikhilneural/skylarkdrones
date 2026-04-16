

SKYLARK DRONES   |   Confidential Assignment Brief
## 6:10 Assistant  |  Founding Full Stack Engineer Assignment    Page 1
## 6:10 Assistant
## Ridgeway Site   |   Overnight Intelligence Platform

## The Story

You are building software for Ridgeway Site, a large industrial facility that runs around the clock.
The site has perimeter gates, storage yards, active work zones, controlled access points, and scheduled drone patrols during the
night. Things rarely go completely quiet. A fence alert could mean wind. A vehicle in the wrong place could be a contractor taking a
shortcut or something more serious. A failed badge swipe could be a tired worker at the wrong gate or the first sign of a problem.
Most mornings begin with one uncomfortable truth:

the site knows something happened, but nobody knows the full story yet.

It is 6:10 AM.
Maya, the operations lead, has just stepped into the ops room. She has less than two hours before the morning review.
Raghav, the night supervisor, has signed off and gone home, but not before leaving behind a half-written note:

“Please check Block C before leadership asks.”

Nisha, the site head, will walk in at 8:00 AM and ask the same question she always asks after a messy night:

What happened, what matters, and what do I need to care about right now?

On Maya’s screen, the night is waiting for her.

- A fence alert near Gate 3.
- A vehicle path near a restricted storage yard.
- Three failed badge swipes at a controlled access point.
- A drone patrol route that crossed the same area later in the night.
- A few signals that look unrelated, but might not be.

Some of it is noise. Some of it is not.

Maya does not want more dashboards. She does not want a flood of logs. She does not want a chatbot making confident guesses.
She wants a system that helps her get to the truth faster.
Your task is to build that system.

By 8:00 AM, Maya needs a clear answer:
- What actually happened last night?
- What was harmless?
- What deserves escalation?
- What did the drone check?
- What still needs follow-up?
- What should go into the morning briefing?

This is the product you are designing.

## Overview


SKYLARK DRONES   |   Confidential Assignment Brief
## 6:10 Assistant  |  Founding Full Stack Engineer Assignment    Page 2
Design and build a hosted, AI-first product for the person who has to make sense of a messy night.
The system should help Maya move from raw overnight signals to a trusted morning decision. The AI should not sit on the side as
a gimmick. It should do real work: gather context, use tools, form a draft understanding, surface uncertainty, and help Maya decide
what matters.

This is not a drone hardware challenge.
This is not a generic dashboard challenge.

This is a challenge in building an AI-native product for judgment under uncertainty.

We encourage you to actively use AI-powered development tools such as Codex, Claude Code, Copilot, Replit, ChatGPT, or
similar tools during development. Part of the evaluation is how effectively you use modern AI tools to build a strong product.

## Project Scope

Your solution should focus on the experience of reviewing overnight activity and preparing the morning briefing.

A strong solution will likely include:

- An AI-first workflow where the system investigates before the user manually does everything
- A meaningful map or spatial view of the site
- Some notion of drone patrol or follow-up mission simulation
- A simple but effective agent that can use tools to gather context
- A human review flow where Maya can inspect, challenge, refine, or approve the AI’s output
- A clear morning summary, handoff, or briefing

We are intentionally leaving room for interpretation. We care about your judgment.

Non-Negotiables

Your solution must include:

- An AI-first workflow where the system does meaningful investigation before the user manually stitches everything together
- A simple but real agent that decides which tool or tools to use
- At least one tool used through MCP or an MCP-style interface
- A map or spatial interface that is meaningfully part of the workflow
- A lightweight drone patrol or follow-up mission simulation
- A review layer where the human can inspect, override, refine, or approve the system’s output

Out of Scope

The following are out of scope:

- Real drone integration
- Live video
- Image processing
- 3D mapping
- Actual sensor integrations
- Physics-heavy flight simulation
- Multiplayer collaboration


SKYLARK DRONES   |   Confidential Assignment Brief
## 6:10 Assistant  |  Founding Full Stack Engineer Assignment    Page 3
Use seeded or simulated data wherever needed.

## What We Are Evaluating

We are looking at whether you can build a product where:

- AI is useful, not decorative
- Tool use is real, not hidden
- Uncertainty is surfaced honestly
- Humans stay in control
- The interface helps the user trust or challenge the system
- The whole thing feels like software built for a real decision-maker under time pressure

## Submission

Please submit:

- A hosted application
- A GitHub repository
- A short write-up describing your approach, tradeoffs, agent design, tool-calling design, and how you used AI tools during
development
- A short demo video with voiceover

## Final Note

This challenge is intentionally open-ended.

The strongest submissions will not be the ones with the most screens.
They will be the ones that make AI feel like a real working layer inside the product.

Build something that feels like the operator is working with an intelligent system, not clicking around while AI sits in a corner.
