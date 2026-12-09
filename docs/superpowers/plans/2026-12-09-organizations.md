# Organizations Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add multi-organization membership, full member wheel visibility, and monthly competition without allowing edits to another user's wheel.

**Architecture:** Keep `habit_months` as the source of each user's wheel. Add organization membership and invite tables in Supabase, expose a small organization/leaderboard UI from the app, and enforce all visibility/edit rules with RLS.

**Tech Stack:** Existing static HTML/Svelte bundle, `auth.js`, Supabase Auth/Postgres/RLS, Vercel.

**Spec:** `docs/superpowers/specs/2026-12-09-organizations-design.md`

## Global Constraints

- A user may belong to multiple organizations.
- Members can view all member wheel details, but only edit their own wheel.
- Existing personal wheels and Google login must continue working.
- Organization data must be isolated by Supabase RLS.

## Review Focus

- A user in two organizations must see the correct member set for the selected organization.
- A non-owner must be unable to update another member's wheel through the client or direct API.
- Removing a member must immediately remove their visibility from the organization.
- Empty organizations and months without a saved wheel must render safely.
- Invite reuse, invalid codes, and expired invites must not grant access.

### Task 1: Supabase organization model

**Files:** Modify `supabase/schema.sql`; create an applied migration in Supabase SQL editor.

- [ ] Add organizations, members, invites, membership indexes, and RLS policies.
- [ ] Change `habit_months` select policy to allow same-organization reads while keeping insert/update owner-only.
- [ ] Verify policies with owner, member, non-member, and removed-member cases.

### Task 2: Organization service layer

**Files:** Create `organization.js`; modify `auth.js`.

- [ ] Implement list/create organization, create/join invite, leave organization, and member/month wheel queries.
- [ ] Return normalized organization and leaderboard records with safe empty states.
- [ ] Keep auth session and personal sync behavior unchanged.

### Task 3: Organization UI

**Files:** Modify `index.html`, `assets/index-DLLEGdlH.css`, `auth.js`.

- [ ] Add an organization picker and create/join controls.
- [ ] Add member list, full wheel detail view, marks/streak/percentage, and monthly leaderboard.
- [ ] Add owner-only member management actions.
- [ ] Keep the compact avatar account menu and sign-out behavior.

### Task 4: Verification and deployment

**Files:** Modify `README.md` if setup instructions change.

- [ ] Test Google login, personal wheel sync, organization switching, invite flow, full member visibility, and owner-only edits.
- [ ] Push to GitHub, wait for Vercel `Ready`, and verify the production URL.
