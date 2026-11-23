---
title: Slither.io
summary: A remake of Slither.io in two versions, Pygame and HTML5 Canvas, with AI snakes that hunt, flee and collect orbs.
kind: project
tech: [Python, Pygame, JavaScript, HTML5 Canvas]
repo: https://github.com/HuyNgyuen/Slither.io
cover: ../../assets/projects/slither-gameplay.png
featured: true
order: 2
---

## What it does

You steer a snake with the mouse, eat orbs to grow, and hold the button or Space to boost. The web version has 15 AI snakes, a live leaderboard, a minimap, a pause menu, a deadly world boundary and particle effects when a snake dies. Killing another snake drops its orbs.

## How it's built

- The **desktop version** is written in Python with **Pygame**. It has its own camera that follows the player and 10 AI snakes.
- The **web version** rebuilds the game on **HTML5 Canvas** in plain JavaScript and adds the full feature set.

## What I'd point out

The AI snakes switch between seeking orbs, escaping bigger snakes and chasing smaller ones, which keeps a round lively without any network play.

Built for the Python Programming course at Saigon University.
