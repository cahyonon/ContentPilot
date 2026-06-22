# ContentPilot_Prototype_Blueprint
Version: MVP 1.0
Purpose: High Fidelity Clickable Prototype Specification for Antigravity

# Product Vision

ContentPilot is a SaaS platform that allows creators, affiliates, and small businesses to:

- Connect multiple social media accounts
- Upload and manage media assets
- Generate AI captions
- Schedule multi-platform posts
- Automate first comments
- Monitor queue execution and posting status
- Manage subscription and usage limits

Target Users:
- Content Creators
- TikTok Affiliates
- Small Businesses
- Agencies (Future Phase)

---

# Design Principles

- Clean SaaS Dashboard
- Modern and premium UI
- Similar quality to:
  - Buffer
  - Hootsuite
  - Metricool
  - Notion
  - Linear
- Fast workflow
- Minimal clicks
- Mobile responsive
- Light mode and dark mode ready

---

# Recommended Style

Theme:
Modern SaaS + Productivity Dashboard

Primary Color:
Indigo / Blue

Accent:
Purple

Font:
Inter

Icons:
Lucide Icons

UI Library Inspiration:
- shadcn/ui
- Linear
- Notion

Border Radius:
Large

Spacing:
Generous whitespace

---

# Sitemap

Authentication
├── Login
├── Register
└── Verify Email

Dashboard
├── Overview
├── Calendar View
├── Queue Monitor
└── Activity Feed

Social Accounts
├── Facebook
├── Instagram
├── TikTok
├── YouTube
└── X

Gallery
├── Grid View
├── Upload
└── Media Detail

Posts
├── Draft
├── Scheduled
├── Processing
├── Completed
└── Failed

Create Post Wizard
├── Select Platform
├── Upload/Pick Media
├── Generate Caption
├── First Comment
├── Preview
└── Schedule

Usage
Subscription
Settings

---

# Navigation Structure

Sidebar:

- Dashboard
- Social Accounts
- Gallery
- Posts
- Queue Monitor
- Usage
- Subscription
- Settings

Top Bar:

- Search
- Notifications
- Theme Toggle
- User Profile

---

# Screen List

01 Login
02 Register
03 Dashboard Overview
04 Calendar Dashboard
05 Queue Monitor
06 Social Accounts
07 Connect Account Modal
08 Gallery Grid
09 Media Detail
10 Posts List
11 Post Detail
12 Create Post Wizard Step 1
13 Create Post Wizard Step 2
14 Create Post Wizard Step 3
15 Create Post Wizard Step 4
16 Create Post Wizard Step 5
17 Create Post Wizard Step 6
18 Schedule Success
19 Usage Dashboard
20 Subscription Management
21 Settings
22 Activity Logs

Total:
22 Screens

---

# Dashboard Widgets

Cards:

- Posts Used
- Connected Accounts
- Storage Usage
- AI Usage

Charts:

- Posts Per Platform
- Posting Success Rate
- Daily Activity

Widgets:

- Upcoming Posts
- Queue Health
- Provider Health
- Recent Activities

---

# Queue Monitor Screen

Sections:

Queue Summary
- Queued Jobs
- Processing Jobs
- Failed Jobs
- Retry Count

Job Table:

Columns:
- Job ID
- Platform
- Status
- Attempt
- Created At
- Error
- Action

Actions:
- Retry
- View Detail

---

# Social Accounts Screen

Cards:

Facebook
Instagram
TikTok
YouTube
X

Status:

Connected
Disconnected
Token Expired
Permission Missing

Actions:

Connect
Reconnect
Disconnect
Refresh

---

# Gallery Screen

Grid View

Card:

Thumbnail
Filename
Aspect Ratio
Size
Duration

Actions:

Preview
Delete
Reuse in Post

Upload Modal:

Drag and Drop
Progress Bar
Metadata Preview

---

# Posts Screen

Tabs:

Draft
Scheduled
Queued
Processing
Completed
Failed

Columns:

Title
Platforms
Status
Scheduled Time
Created By
Actions

Actions:

View
Edit
Clone
Retry
Cancel

---

# Create Post Wizard

Step 1:
Select Platforms

Step 2:
Upload or Select Media

Step 3:
Generate Caption
Manual Edit
Platform Specific Caption

Step 4:
Configure First Comments

Step 5:
Preview Per Platform

Step 6:
Schedule

Success Screen:
Show schedule summary and next actions.

---

# Post Detail Screen

Sections:

Post Summary
Media Preview
Destinations
Comments
Execution History

Destination Cards:

Facebook
Instagram
TikTok
YouTube
X

Status:

Success
Failed
Retrying
Processing

Actions:

Retry
View Error

---

# Usage Screen

Cards:

Monthly Posts
Storage Usage
AI Requests
Comments Used

Progress Bars:

Usage vs Limit

---

# Subscription Screen

Cards:

Free
Creator
Pro
Agency (Coming Soon)

Features Comparison Table

Actions:

Upgrade
Manage Subscription

---

# Settings Screen

Profile
Timezone
Password
Notification Preferences
Theme
Language

---

# API Mapping

Dashboard
→ GET /dashboard/summary

Social Accounts
→ GET /social/accounts
→ POST /social/callback

Gallery
→ POST /gallery/upload
→ GET /gallery

Posts
→ POST /posts
→ POST /posts/schedule
→ POST /posts/{id}/retry

Usage
→ GET /usage

Jobs
→ GET /jobs
→ GET /jobs/{id}

---

# States

Loading
Empty
Success
Error
Expired Token
Permission Missing
Retrying
Partially Completed

Every screen must include:

- Skeleton Loading
- Empty State
- Error State

---

# Deliverables Required from Antigravity

1. High Fidelity UI
2. Fully Clickable Prototype
3. Complete Navigation
4. Light and Dark Mode
5. Desktop Responsive
6. Tablet Responsive
7. Mobile Responsive
8. Reusable Component Library
9. Design Tokens
10. Developer Handoff Ready
