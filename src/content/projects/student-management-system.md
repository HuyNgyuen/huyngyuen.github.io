---
title: Student Management System
summary: A desktop system for a high school with four roles, grades, timetables, statistics and Excel/PDF export.
kind: project
tech: [Java, Java Swing, MySQL, Apache POI, PDFBox]
repo: https://github.com/HuyNgyuen/StudentManagementSystem
cover: ../../assets/projects/qlhs-dashboard.png
featured: true
order: 3
---

## What it does

Administrators, homeroom teachers, subject teachers and students each sign in to a view that fits their role. Staff manage students and parents, teachers, classes and rooms, homeroom and teaching assignments, timetables and grades. A dashboard and a statistics module summarise results.

## How it's built

- **Java Swing** with the Nimbus look and feel, in a three-tier structure (DTO, BUS, database access).
- **MySQL** for storage through MySQL Connector/J.
- **Apache POI** for Excel import and export, **PDFBox** for PDF reports, **Log4j** for logging.

## What I'd point out

Permissions are enforced per role, so a subject teacher can only enter grades for the classes and subjects they are assigned to.
