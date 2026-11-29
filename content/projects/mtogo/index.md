+++
title = "MTOGO: a food delivery platform"
date = "2026-11-29T18:00:00+01:00"
draft = false
kicker = "Team project · Kanban & DevOps · Nov 2026"
description = "A full-stack food delivery platform built by a team of four in three weeks with Java, React, Docker and a full CI/CD pipeline. I ran the server and the DevOps setup, and built the delivery bonus, rating and restaurant management features."
summary = "A full-stack food delivery platform built by a team of four in three weeks with Java, React, Docker and a full CI/CD pipeline. I ran the server and the DevOps setup, and built the delivery bonus, rating and restaurant management features."
tech = ["Java", "Javalin", "Hibernate", "PostgreSQL", "React", "Docker", "GitHub Actions", "Prometheus", "Grafana"]
tags = ["Project", "MTOGO", "DevOps", "Kanban", "Java", "React", "Docker", "CI/CD"]
showTableOfContents = false
+++

MTOGO is a food delivery platform where customers order food from local restaurants, restaurants manage their own menus, and delivery agents pick up and deliver the orders. Four of us built it in three weeks as the group project in the **Kanban and DevOps** course. It runs in production, and every merge to `main` is tested and deployed automatically.

<div class="project-facts">
  <div><span>My role</span><strong>DevOps &amp; full-stack developer</strong></div>
  <div><span>Team</span><strong>4 developers</strong></div>
  <div><span>Period</span><strong>10–29 Nov 2026</strong></div>
  <div><span>My work</span><strong>30 issues · 23 pull requests</strong></div>
</div>

**Live site:** [mtogo.roneu.dk](https://mtogo.roneu.dk) · **API:** [mtogo.api.roneu.dk](https://mtogo.api.roneu.dk/api/health) · **Code:** [github.com/Freddyboi123/MTOGO](https://github.com/Freddyboi123/MTOGO) · **Kanban board:** [GitHub Projects](https://github.com/users/Freddyboi123/projects/1)

![The MTOGO front page in Danish, with an address search, cuisine filters and a restaurant search](screenshot.png)

{{< tabs >}}

{{< tab label="Summary" >}}

### The case

MTOGO is a fictional company that wants a platform for three kinds of users, plus its own management:

- **Customers** create an account, browse restaurants and menus, order, follow the order status and rate the food, the experience and the delivery agent afterwards.
- **Restaurants** apply to join, and once approved they manage their own restaurant and menu. MTOGO takes a commission that falls from 6% on small orders to 3% on orders over 1,000 DKK.
- **Delivery agents** apply to drive, see the available orders, accept them, report time estimates and status, and earn **performance-based bonuses** that have to stay financially sustainable for MTOGO.
- **Management** has a dashboard of order status, and admins review restaurant and driver applications.

The whole site is available in Danish and English. Payment is mocked, as the case allows.

### What we delivered

- **9 epics and more than 30 user stories**, from browsing restaurants to becoming a delivery agent.
- A **Java REST API** and a **React** web app, each running in its own Docker container on a DigitalOcean server behind HTTPS.
- A **CI/CD pipeline**: every pull request is built and tested, and every merge to `main` is deployed and smoke-tested automatically.
- **Around 300 backend tests**, frontend unit and contract tests, Playwright end-to-end tests and smoke tests against production. The build fails if backend line coverage drops below 60%.
- **Monitoring** with Prometheus and Grafana, and **feature flags** so unfinished work can be merged without being shown to users.

### By the numbers

| | |
|---|---|
| Commits | 310 |
| Issues on the board | 123 (epics, user stories, tech stories and bugs) |
| Pull requests | 90, each reviewed by a teammate before merging |
| Backend tests | ~300 JUnit tests |
| Line coverage | 66% when the minimum was raised to 60% |

{{< /tab >}}

{{< tab label="Features" >}}

MTOGO has **five user roles**, plus visitors who aren't logged in. Each role sees its own pages, and the API checks the role on every request (JWT tokens with roles). A user can have more than one role. For example, a customer who is approved as a restaurant owner keeps the customer role too.

| Role | Who | Main page |
|---|---|---|
| **Visitor** | anyone, not logged in | front page, restaurant list and menus |
| **Customer** | anyone who signs up | ordering, order history and profile |
| **Restaurant owner** | a customer whose restaurant application was approved | restaurant panel |
| **Delivery agent** | a customer whose driver application was approved | delivery panel |
| **Admin** | MTOGO staff | admin panel |
| **Management** | MTOGO's owners | management dashboard |

### Everyone

- **Browse restaurants** without an account: search by name, filter by cuisine (pizza, burger, sushi, Asian, Indian and more), and enter a delivery address to see only the restaurants within 10 km, sorted by distance.
- **See every menu** with categories, descriptions and prices before ordering.
- **Danish or English**: switch language at any time, and dates and prices follow the language.

### Customers

- **Sign up** with email verification, log in, and reset a forgotten password by email.
- **Basket and ordering**: put dishes in a basket and place the order. Payment is mocked, as the case allows.
- **Follow the order**: the order history updates the status by itself every 30 seconds, from received to delivered.
- **Rate the order** once it is delivered: the food, the overall experience and the delivery agent, each from 1 to 5, with an optional comment. Each order can be rated once.
- **Apply to become a restaurant owner or a delivery agent** from the profile page, and follow the application's status there.

### Becoming a restaurant: apply, then approved or rejected

A restaurant isn't just created. It goes through an application that MTOGO staff decide on:

1. **The customer applies** with the restaurant's name, cuisine, address and description.
2. **An admin reviews** the application in the admin panel and makes one of three decisions:
   - **Approve**: the restaurant is created and the applicant gets the *restaurant owner* role.
   - **Reject**: with an optional message to the applicant explaining why.
   - **Request more information**: the admin writes what is missing, and the applicant can **change the application and send it again**.
3. **The applicant gets an email** on every status change.

Applying to become a **delivery agent** follows the same flow. An approved applicant gets the *delivery agent* role and the delivery panel. Admins can also **ban** an applicant.

### Restaurant owners

- **Edit the restaurant**: name, cuisine, description and phone number. The address is locked after approval, because it decides the delivery area.
- **Build the menu**: create categories (e.g. *Pizzas*, *Drinks*) and add dishes with name, description and price.
- **Live menu updates**: change a price, rename a dish or mark it **sold out**. The change is saved at once, and customers see it the next time they open the menu. There's no deploy and nobody at MTOGO has to approve it, because restaurants manage their own menus.
- **Show or hide the restaurant**, for example while the menu is being built.
- **Receive orders** and update their status as the kitchen works on them.

### Delivery agents

- **See the available orders** and **accept** one.
- **Report progress** step by step: on the way to pick up, picked up, delivered. They also give the customer a **time estimate**.
- **Earn bonuses** on every delivery: 1% of the order value excluding VAT (capped at half of MTOGO's commission), plus **10 DKK** for deliveries before 08:00 or after 22:00 and **5 DKK** for a 5-star rating.
- **Bonus overview**: every bonus in a month with its reason and the month's total, with navigation back through earlier months.

### Admins

- **Review applications** from restaurants and delivery agents, with approve, reject or request more information, and instant feedback in the UI.
- **Manage restaurants**: edit, hide, **lock** (with a reason) or delete a restaurant. A locked restaurant can't change its menu.
- **Manage delivery agents**: edit, lock, ban or delete.
- **See all orders** and assign roles to users.

### Management

- **Dashboard of order status**, so MTOGO's owners can see the day's activity at a glance.
- **Commission** is calculated on every order, falling from 6% on small orders to 3% on orders over 1,000 DKK.

### Behind the scenes

- **Feature flags** decide which features are visible, so a half-finished feature can be in production without users seeing it.
- **Monitoring**: every request is measured, and a Grafana dashboard shows traffic, response times and errors.

{{< /tab >}}

{{< tab label="My responsibilities" >}}

On the Kanban board, I was assigned **30 issues** and opened **23 pull requests**. My work fell into two areas.

### 1. Server, deployment and DevOps

I owned the infrastructure. The team agreed early on that I would handle the server, so setup and deployment issues went to me.

| Issue | What I did |
|---|---|
| [#18](https://github.com/Freddyboi123/MTOGO/issues/18), [#17](https://github.com/Freddyboi123/MTOGO/issues/17) | Set up the **DigitalOcean server**, file access for the team and a **PostgreSQL** database the team could connect to remotely |
| [#19](https://github.com/Freddyboi123/MTOGO/issues/19), [#48](https://github.com/Freddyboi123/MTOGO/issues/48) | First deployment of the backend, then the frontend, as Docker containers behind a **Caddy** reverse proxy with HTTPS |
| [#22](https://github.com/Freddyboi123/MTOGO/issues/22) | **CD pipeline**: GitHub Actions builds and tests on every push to `main`, then pushes Docker images to Docker Hub for the server |
| [#28](https://github.com/Freddyboi123/MTOGO/issues/28) | **Quality gates in CI**: JaCoCo test coverage with a minimum the build must meet, and SpotBugs static analysis, with a summary on every run |
| [#29](https://github.com/Freddyboi123/MTOGO/issues/29) | **Branch protection** on `main`: no direct pushes, and every merge needs a review and a passing build |
| [#91](https://github.com/Freddyboi123/MTOGO/issues/91), [#154](https://github.com/Freddyboi123/MTOGO/issues/154) | **Monitoring**: a `/metrics` endpoint in the backend, Prometheus collecting it, and a Grafana dashboard of requests, response times and errors |
| [#90](https://github.com/Freddyboi123/MTOGO/issues/90), [#111](https://github.com/Freddyboi123/MTOGO/issues/111) | **Feature flags**: fixed a bug where every flag was off in production, by moving the flags to a committed file |
| [#133](https://github.com/Freddyboi123/MTOGO/issues/133) | Moved email from Gmail to **Brevo**, because DigitalOcean blocks the usual SMTP ports |
| [#59](https://github.com/Freddyboi123/MTOGO/issues/59), [#132](https://github.com/Freddyboi123/MTOGO/issues/132) | **Restored the server** after it stopped responding, and fixed server-side issues |

### 2. Features, from database to screen

| Issue | Feature |
|---|---|
| [Epic 1](https://github.com/Freddyboi123/MTOGO/issues/62): [US-01](https://github.com/Freddyboi123/MTOGO/issues/67), [US-02](https://github.com/Freddyboi123/MTOGO/issues/68) | Customers can browse the restaurants and see each menu with prices. I owned this epic, including its test data ([#54](https://github.com/Freddyboi123/MTOGO/issues/54)) |
| [US-13](https://github.com/Freddyboi123/MTOGO/issues/79) | **Bonus overview** for delivery agents: every bonus earned in a month, the reason for it and the total, with month navigation |
| [US-14](https://github.com/Freddyboi123/MTOGO/issues/80) | **Extra bonuses**: 10 DKK for deliveries before 08:00 or after 22:00, and 5 DKK for a 5-star rating. Recalculated safely if the customer rates after delivery |
| [US-19](https://github.com/Freddyboi123/MTOGO/issues/85) | **Ratings**: customers rate the food, the experience and the delivery agent from 1 to 5 once the order is delivered, with validation of every rule |
| [US-25](https://github.com/Freddyboi123/MTOGO/issues/105) | **Admin decisions** on restaurant applications: immediate feedback in the UI, and a fix for a bug that crashed the page after every decision |
| [#199](https://github.com/Freddyboi123/MTOGO/issues/199) | **Restaurant owners** can edit their restaurant's details and build its menu from scratch |
| [#187](https://github.com/Freddyboi123/MTOGO/issues/187), [#193](https://github.com/Freddyboi123/MTOGO/issues/193) | **Concurrency fixes**: driver applications and delivery estimates now run in one transaction with a row lock, so two admins or two requests can't overwrite each other |
| [#202](https://github.com/Freddyboi123/MTOGO/issues/202) | Fixed the failing Playwright end-to-end tests |

I also wrote the team's first user stories ([#10](https://github.com/Freddyboi123/MTOGO/issues/10)) and created the repository ([#4](https://github.com/Freddyboi123/MTOGO/issues/4)).

{{< /tab >}}

{{< tab label="Tech stack" >}}

### Backend

| Technology | Used for |
|---|---|
| **Java 27**, Maven | Language and build |
| **Javalin 6** | REST API, with routes, roles and error handling |
| **Hibernate** + HikariCP | ORM and connection pool, including pessimistic locking for concurrent updates |
| **PostgreSQL 16** | Database in production. H2 in memory for tests |
| **JWT** + BCrypt | Login tokens with roles (customer, restaurant owner, delivery agent, admin), and password hashing |
| Jakarta Mail + **Brevo** | Emails on application status changes |
| Jackson, Lombok | JSON and less boilerplate |

### Frontend

| Technology | Used for |
|---|---|
| **React 18** + **Vite 5** | The web app |
| React Router | Pages for customers, restaurants, delivery agents and admins |
| CSS modules | Scoped styling, built from the team's Figma design |
| Own translation layer | Danish and English on every page |

### Testing and quality

| Technology | Used for |
|---|---|
| **JUnit 5** | ~300 unit and integration tests on the backend, against H2 |
| **Vitest** | Frontend unit tests, and a contract test that checks every API call in the frontend matches a route in the backend |
| **Playwright** | End-to-end tests in a real browser against a backend with test data |
| **JaCoCo** | Line coverage, with a minimum that fails the build (raised from 25% to 60%) |
| **SpotBugs** | Static analysis. High-priority findings fail the build |

### DevOps and infrastructure

| Technology | Used for |
|---|---|
| **GitHub Actions** | CI on every pull request, CD on every merge, Playwright, and smoke tests after each deploy |
| **Docker** + Docker Hub | One image for the backend and one for the frontend (built with nginx), tagged with the commit |
| **DigitalOcean** droplet + Docker Compose | The production server |
| **Caddy** | Reverse proxy with automatic HTTPS |
| **Prometheus** + **Grafana** | Metrics and dashboards for the production backend |
| Feature flags | Unfinished features merged and deployed but switched off, and switchable on the server without a new deploy |
| **GitHub Projects** | The Kanban board |

{{< /tab >}}

{{< tab label="How we worked" >}}

The course was about **Kanban and DevOps**, so the way we worked was as important as the code. Everything below is written down in the repository's `docs` folder.

### Kanban

- Issues moved through **Backlog → Ready → In Progress → In Review → Done**, with clear rules for each step. For example, an issue could only be Ready when it had acceptance criteria.
- **WIP limits**: one issue per person at a time, and at most two user stories in progress at once. We finished what we started before starting something new.
- **Feature-driven**: each epic was a feature, its user stories were sub-issues, and tasks were sub-issues of the stories. A feature was only done when it was in production.
- A **Definition of Done** for tasks, user stories and features. A story was done when it worked from database to screen and was deployed.

### Measuring the flow

Every week we held a **flow review** and measured throughput and cycle time from the board:

| | Week 1 | Week 2 |
|---|---|---|
| Issues completed | 17 | 21 |
| Issues with measurable cycle time | 6 of 17 | 20 of 21 |
| Average cycle time | 1.0 day | 1.6 days (median 1 day) |

The reviews showed that **In Review** was where work waited, and that pull requests based on other unmerged branches caused merge problems. We changed our policies to review open pull requests before starting new work, to always branch from the newest `main`, and to set the Started date when work begins, so the numbers became reliable.

### Collaboration

- Nobody worked directly on `main`. Short-lived branches were merged through **pull requests**, and every one needed a review from another team member and a passing build.
- **Feature flags** let us merge unfinished work every day instead of keeping long-lived branches.
- Releases followed **Semantic Versioning**, and all documentation was written in English.

{{< /tab >}}

{{< tab label="Challenges & learnings" >}}

These are the problems I learned the most from.

### Feature flags that were always off in production

Features that worked locally were missing on the live site. The flags were read from `config.properties`, which is git-ignored because it holds secrets, so the Docker image built in CI never contained it, and every flag defaulted to `false`. I moved the flags to a committed `feature-flags.properties` file, and kept environment variables as an override, so a flag can still be switched off on the server without a deploy ([#112](https://github.com/Freddyboi123/MTOGO/pull/112)).

**Learning:** separate *configuration* (shared, committed) from *secrets* (per environment), and test what actually runs in production. That is why we added smoke tests after every deploy.

### Two admins deciding the same application

Approving a driver application saved the agent, the role and the status in separate transactions, and two admins could approve and reject the same application at once. I moved the whole decision into **one transaction with a pessimistic row lock** taken before the "is it still pending?" check. Then I wrote a test that runs two threads against the same application and checks that exactly one decision wins ([#196](https://github.com/Freddyboi123/MTOGO/pull/196)). The confirmation email is sent after the commit, so it never holds the lock.

**Learning:** a check followed by a write is not safe under concurrency unless the row is locked, and race conditions need a test that actually runs in parallel.

### Email blocked in production

Emails worked locally but not on the server, because DigitalOcean blocks the usual SMTP ports on droplets. I moved production mail to Brevo's SMTP relay, and made host, port and sender address configurable, so no code changes were needed ([#133](https://github.com/Freddyboi123/MTOGO/issues/133)).

### Monitoring without too many time series

When I added Prometheus metrics, I tagged each request with the **route template** (`/api/orders/{id}`) and not the actual path. Otherwise every order ID would create a new time series in Prometheus. The Prometheus UI is only reachable through an SSH tunnel, not from the internet ([#126](https://github.com/Freddyboi123/MTOGO/pull/126)).

### Quality gates that only go up

I introduced the coverage requirement at **25%**, just below the 28.7% we had at the time, so it couldn't drop. It was raised to **60%** as tests were added, when coverage reached 66%. A gate that starts at what you have, and is never lowered, gets accepted by the team instead of being worked around.

### What I take with me

- How to own a **production environment** for a team: server, database, HTTPS, deployment, email and monitoring.
- How to build a **CI/CD pipeline** with real quality gates, so `main` is always deployable.
- How to work in a **Kanban** team with WIP limits, a Definition of Done and flow metrics, and how to use those metrics to change the way we work.
- How to deliver features **from database to screen**, with tests on every level.

{{< /tab >}}

{{< /tabs >}}
