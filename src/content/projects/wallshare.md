---
title: WallShare
summary: A Flutter app that turns a text prompt into an image with AI and shares it in a real-time feed.
kind: project
tech: [Flutter, Dart, Firebase, Stability AI, Provider]
repo: https://github.com/HuyNgyuen/WallShare
featured: true
order: 1
---

## What it does

People sign in with Google, describe an image in words, and get an AI-generated picture back. They can post it with a description, a category and tags. The feed updates in real time, and others can like, comment and search by tag or category. Each user has a profile they can edit.

## How it's built

- **Flutter** for the mobile app, with **Provider** for state.
- **Firebase Authentication** for Google Sign-In, **Firestore** for posts and the live feed, **Storage** for the images.
- **Stability AI** generates the image from the prompt.

## What I'd point out

Likes, comments and follows listen to Firestore snapshots, so they update for everyone without a refresh.
