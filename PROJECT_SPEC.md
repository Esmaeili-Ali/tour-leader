# PROJECT_SPEC.md

# Domestic Tourism Platform — Presentation MVP

## 1. Project Vision

Build a small, functional, Persian-language web application that demonstrates a platform connecting tourists with tour leaders for domestic tours within Iran.

**IMPORTANT: This is a university project intended to be demonstrated in a short presentation video. It is NOT a production-ready commercial tourism platform.**

The primary objective is to deliver a presentable application with:

- A polished and complete Persian RTL user interface.
- A real PostgreSQL database.
- Basic authentication and user roles.
- A few functional end-to-end workflows.
- Real data persistence.
- A clean and understandable user experience.
- Seeded demo accounts and sample data.
- No unnecessary complexity or features.

The final result must be something the user can launch, navigate, and confidently demonstrate in a short video.

Do not overengineer this project.

Do not attempt to implement every feature of a real tourism marketplace.

**Prioritize presentation quality, functional demonstration flows, and reliable database integration over feature quantity.**

---

## 2. Strict Project Scope

### Included

- Persian-only UI with RTL support.
- Domestic tours within Iran.
- User registration and authentication.
- Two application roles: `USER` and `TOUR_LEADER`.
- User profiles.
- Public tour discovery and filtering.
- Tour details.
- Tour leader dashboard.
- Tour creation and management.
- Optional tour services.
- Basic booking functionality.
- Simulated payment/booking confirmation.
- User dashboard and booking history.
- PostgreSQL database and persistent data.
- Seed/demo accounts and realistic sample tours.

### Explicitly Excluded

Do NOT implement:

- Admin panel or admin dashboard.
- Admin role or admin permissions.
- Admin approval workflows.
- Admin reports or analytics.
- Real payment gateway integration.
- Real money transfers.
- Email or SMS verification.
- Chat or messaging.
- Notification infrastructure.
- Mobile applications.
- AI features.
- Multi-language support.
- International tours.
- Group bookings.
- Complex invitation management.
- Multi-stage photo moderation.
- Advanced review moderation.
- PDF/Excel reporting.
- Automatic minimum-capacity cancellation.
- Complex background jobs.
- Any feature not explicitly required by this specification.

Do not introduce additional features based on assumptions about what a future tourism platform might need.

---

## 3. User Roles

There are only TWO roles in this project.

### 3.1 Guest

Guests can:

- Visit the homepage.
- Browse public tours.
- Search and filter tours.
- View tour details.
- View basic tour leader information.
- Register or sign in.

Guests cannot book tours.

### 3.2 Registered User

Registered users can:

- Browse tours.
- View and edit their profile.
- Book a tour for themselves.
- Select optional services.
- Complete the simulated payment process.
- View their bookings.
- View booking history.
- Cancel eligible bookings.

### 3.3 Tour Leader

Tour leaders can:

- Access their own dashboard.
- Create tours.
- Edit their own tours.
- Publish their own tours.
- Add optional services.
- View their own tours.
- View bookings for their own tours.
- See booking counts and remaining capacity.
- Cancel their own tours according to the simplified cancellation rules.

A user must never be able to access or modify another user's private information.

A tour leader must never be able to modify another leader's tours.

All role and ownership checks must happen on the server, not just in the UI.

### Tour Leader Account Creation

Do not implement an application-and-approval workflow.

For this demonstration, provide a seeded tour leader account.

If another tour leader account is needed, the project owner can assign the `TOUR_LEADER` role directly in the database.

Do not build an admin interface for role management.

---

## 4. Localization and Formatting

- The entire application must be in Persian.
- The interface must use RTL layout.
- The platform is limited to Iran.
- Display dates using the Gregorian calendar.
- Do not implement Jalali date conversion.
- Display prices in Iranian Toman.
- Use natural Persian labels and descriptions.
- Do not expose internal technical status values to users.

---

## 5. Main Application Pages

Only implement pages required for the demonstration.

### 5.1 Homepage

The homepage should include:

- A clear introduction to the platform.
- A visually attractive hero section.
- Featured or popular tours.
- Tour discovery/search section.
- Navigation to registration and login.
- A clear path to explore available tours.

The homepage should look complete and polished enough for a university presentation.

### 5.2 Tour Listing

Display public published tours.

Each tour card should include:

- Cover image.
- Tour title.
- Origin.
- Destination.
- Departure date.
- Duration.
- Base price.
- Remaining capacity.

Basic filtering:

- Origin.
- Destination.
- Departure date.
- Price range.

Only published public tours should appear in public listings.

### 5.3 Tour Details

Display:

- Tour title.
- Description.
- Tour images.
- Origin and destination.
- Optional intermediate stops.
- Departure and return dates.
- Transportation information.
- Itinerary.
- Minimum and maximum capacity.
- Remaining capacity.
- Base price.
- Optional services and their prices.
- Tour leader information.
- Booking button.

### 5.4 Authentication

Implement:

- Registration.
- Login.
- Logout.

Authentication should be simple and reliable.

Do not add social login, email verification, or unnecessary authentication features.

### 5.5 User Dashboard

The user dashboard should contain:

- Basic profile information.
- User's bookings.
- Booking statuses.
- Tour information.
- Links to booking details.
- Profile editing.

### 5.6 User Profile

Required fields:

- First name.
- Last name.
- Email.
- Mobile phone.
- Date of birth.
- Gender.

National ID and profile picture are optional and can be omitted from this MVP.

Users can browse tours without completing their profile, but they must complete the required fields before booking.

### 5.7 Tour Leader Dashboard

The tour leader dashboard should contain:

- A list of tours created by the logged-in leader.
- Tour status.
- Booking count.
- Remaining capacity.
- Create tour button.
- Edit tour action.
- View tour action.

Keep this dashboard simple and visually consistent with the rest of the application.

### 5.8 Create/Edit Tour

Tour leaders should be able to create tours with the following information:

- Title.
- Description.
- Origin.
- Main destination.
- Optional intermediate destinations.
- Itinerary.
- Departure date and time.
- End date and time.
- Transportation (free text).
- Minimum capacity.
- Maximum capacity.
- Base price in Toman.
- Requirements and conditions.
- Public/private visibility.
- Optional services.

Each optional service must contain:

- Title.
- Optional description.
- Price.

Do not create a complicated form or introduce unnecessary fields.

---

## 6. Tour Management

Each tour occurrence on a distinct date must be stored as a separate tour record.

### Tour Visibility

- Public is the default visibility.
- Published public tours appear in public discovery.
- Private tours must not appear in public listings.

Private tours can be stored in the database, but a full invitation-management system is NOT required for this MVP.

### Simplified Tour Publishing

There is no admin approval process.

The flow is:

1. Tour leader creates a tour.
2. The tour is saved as a draft.
3. Tour leader publishes it.
4. The tour becomes visible in public discovery if it is public.

Use simple statuses:

- `DRAFT`
- `PUBLISHED`
- `CANCELLED`

Do not implement complex state machines.

Editing a published tour does not require reapproval.

### Optional Services

Tour leaders can define optional services.

Users can select any number of available optional services when booking.

Final price calculation:

`Final Price = Base Price + Sum of Selected Optional Service Prices`

The booking must preserve a snapshot of:

- Base price.
- Selected services.
- Selected service prices.
- Final price.

Changing a tour's current price or optional services must not modify existing booking records.

---

## 7. Booking Workflow

This is one of the most important parts of the demonstration.

The booking process must actually work and persist data in PostgreSQL.

### Booking Flow

1. Guest opens a published public tour.
2. Guest signs in or registers.
3. User completes missing required profile information.
4. User selects optional services.
5. Application calculates the final price.
6. User clicks the simulated payment/confirmation button.
7. Application creates a booking in the database.
8. User sees a booking success page.
9. Booking appears in the user's dashboard.
10. Tour leader sees the updated booking count and remaining capacity.

### Booking Rules

- One account can book only for itself.
- One booking represents one participant.
- Only published tours can be booked.
- User must be authenticated.
- Required profile information must be complete.
- Maximum capacity must never be exceeded.
- Prevent duplicate active bookings by the same user for the same tour.

Capacity validation must happen on the server.

Use a database transaction or another safe approach to prevent overbooking when multiple booking requests happen simultaneously.

### Simulated Payment

There is NO real payment integration.

The payment process is only a demonstration.

When the user clicks the payment button:

- Simulate a successful payment.
- Create the booking.
- Update the available capacity.
- Display a success page.

Clearly document that this is a simulated payment flow.

Never claim that a real financial transaction has taken place.

### Booking Cancellation

For this MVP:

- Users can cancel bookings up to five days before the tour starts.
- Cancellation is not allowed inside the five-day cutoff.
- Cancelled bookings remain visible in booking history.
- Cancelled bookings do not count toward active capacity.

Tour leaders can cancel their own tours.

When a tour is cancelled, its active bookings must also be marked as cancelled.

Do not implement automatic minimum-capacity cancellation or scheduled background jobs.

---

## 8. Database Requirements

**A real PostgreSQL database is mandatory.**

Do not replace database functionality with:

- Hardcoded arrays.
- Browser local storage.
- Static JSON files as the main data source.
- Mock API responses.

The application must persist data across restarts.

### Technology

- PostgreSQL.
- TypeScript.
- Use the existing ORM if the repository already has one.
- If Prisma is already present or is the simplest compatible solution, use Prisma.

Do not introduce unnecessary database dependencies.

### Minimum Database Entities

Implement only the entities required for the application:

- `User`
- `UserProfile` (can be combined with User).
- `Tour`
- `TourOptionalService`
- `Booking`
- `BookingSelectedService`

Additional entities are allowed only when genuinely necessary.

### Persistence Requirements

- Users persist after application restart.
- Tours persist after application restart.
- Optional services persist after application restart.
- Bookings persist after application restart.
- Booking price snapshots remain unchanged after tour edits.
- User email must be unique.
- Use appropriate foreign keys and database constraints.
- Passwords must be securely hashed.
- Never store plain-text passwords.

### Seed Data

Create a database seed script.

It must provide:

- At least one normal user account.
- At least one tour leader account.
- Several realistic public tours in Iran.
- Optional services for at least one tour.
- Enough sample data to make the homepage and listing page look populated.

Provide demo credentials in the development README.

The application should be ready to demonstrate immediately after database setup and seeding.

---

## 9. Technology Stack and Architecture

Confirmed stack:

- Next.js.
- TypeScript.
- SCSS.
- PostgreSQL.

Inspect the existing repository before making technology decisions.

Follow existing project conventions whenever reasonable.

### Architecture

Use a simple modular monolith.

- Organize code by feature/domain.
- Keep UI components separate from business logic where appropriate.
- Keep database access organized.
- Validate important inputs on the server.
- Enforce permissions on the server.
- Keep booking logic and capacity validation server-side.

Do NOT introduce:

- Microservices.
- Event buses.
- CQRS.
- Unnecessary abstraction layers.
- Complex architecture for hypothetical future requirements.

Choose the simplest maintainable solution.

---

## 10. Mandatory UI/UX Design References

Claude Code MUST inspect and use the following design references.
the directory is in `./booking-design`
Read them in this exact order:

1. `SKILL.md` — Master design reference. Read first.
2. `references/DESIGN.md` — Extended design tokens and component specifications.
3. `references/ANIMATIONS.md` — Motion and keyframe specifications.
4. `references/LAYOUT.md` — Grid and layout containers.
5. `references/COMPONENTS.md` — DOM component patterns.
6. `screens/scroll/` — Scroll journey screenshots. Study them before implementing relevant pages.

Find the actual installed skill path.

If any file or directory is missing:

- Inspect reasonable installation paths.
- Report which references are unavailable.
- Do not guess their contents.
- Do not fabricate substitute instructions.

### UI Quality Requirements

- Persian-only interface.
- RTL layout.
- SCSS styling.
- Consistent design system.
- Responsive layout.
- High-quality typography.
- Proper spacing and visual hierarchy.
- Smooth but restrained animations.
- Clear loading, empty, error, and success states.
- Polished forms and buttons.
- Consistent dashboard design.

Avoid generic AI-generated UI patterns.

The result must look like a thoughtfully designed university project, not a collection of unrelated template pages.

---

## 11. Security and Validation

Implement the basic security requirements:

- Secure password hashing.
- Server-side input validation.
- Authentication checks.
- Role checks.
- Ownership checks.
- Users can access only their own bookings.
- Tour leaders can manage only their own tours.
- Validate prices, dates, and capacities.
- Prevent bookings for unpublished or full tours.
- Prevent duplicate active bookings.
- Use safe database transactions where necessary.

This is a university MVP, not a production security certification.

However, do not knowingly implement insecure shortcuts in authentication, authorization, or database operations.

---

## 12. Mandatory Demonstration Scenarios

The finished application MUST support the following scenarios.

These scenarios define what must actually work in the final presentation.

### Scenario A — Discover a Tour

1. Open the homepage.
2. Browse public tours.
3. Apply a filter.
4. Open a tour details page.
5. View tour information and optional services.

### Scenario B — Book a Tour

1. Sign in using the seeded user account.
2. Open a published tour.
3. Select optional services.
4. Show the updated final price.
5. Complete the simulated payment.
6. Display booking success.
7. Open the user dashboard.
8. Show the saved booking.

### Scenario C — Create a Tour

1. Sign in using the seeded tour leader account.
2. Open the tour leader dashboard.
3. Create a new tour.
4. Add an optional service.
5. Save and publish the tour.
6. Navigate to public discovery.
7. Show that the newly published tour is visible.
8. Open its details page.

### Scenario D — Demonstrate Database Integration

1. Book a tour using the user account.
2. Open the tour leader dashboard.
3. Show the updated booking count.
4. Show the updated remaining capacity.
5. Restart the application.
6. Verify that the tour and booking still exist.

These are the most important acceptance criteria.

Do not spend time implementing secondary features while these scenarios are incomplete or unreliable.

---

## 13. Development Phases

Development must be incremental.

### Phase 0 — Repository Inspection

Before making changes:

- Inspect the repository.
- Inspect the current Git status.
- Inspect existing dependencies.
- Inspect the Next.js structure.
- Inspect the current styling setup.
- Inspect database configuration.
- Inspect authentication if it exists.
- Read this specification.
- Locate and read all mandatory design references.

Do not assume the repository is empty.

Do not replace existing work without inspection.

Report the findings before implementation.

### Phase 1 — UI Foundation

Implement:

- Application layout.
- Navigation.
- Typography.
- Design tokens.
- RTL support.
- Homepage.
- Tour listing UI.

Use realistic placeholder data temporarily.

Focus on visual quality.

### Phase 2 — Main UI Screens

Implement:

- Tour details.
- Login.
- Registration.
- User dashboard.
- User profile.
- Tour leader dashboard.
- Create/edit tour forms.

Complete the UI first.

### Phase 3 — Database and Authentication

Implement:

- PostgreSQL connection.
- Database schema.
- Migrations.
- Authentication.
- User roles.
- Server-side authorization.
- Seed scripts.
- Demo accounts.
- Sample tours.

### Phase 4 — Functional Demonstration Flows

Connect the UI to the database.

Implement:

- Public tour discovery.
- Tour details.
- Tour creation.
- Tour publishing.
- Optional services.
- Price calculation.
- Booking.
- Simulated payment.
- Booking history.
- Tour leader booking overview.
- Capacity updates.

At this stage, the core demonstration scenarios must work end-to-end.

### Phase 5 — Presentation Readiness

- Fix visible UI defects.
- Fix functional bugs.
- Test all mandatory demonstration scenarios.
- Verify database persistence.
- Verify demo accounts.
- Verify seed scripts.
- Prepare setup instructions.
- Make sure the project can be launched easily.
- Remove misleading UI elements for features that do not exist.

The final application must be ready to open and demonstrate without manually editing database records during the presentation.

---

## 14. Definition of Done

The project is considered complete when:

- The application runs successfully.
- PostgreSQL is connected.
- Database migrations work.
- Seed scripts work.
- Demo accounts can sign in.
- The interface is Persian and RTL.
- Public tours load from PostgreSQL.
- Tour details load from PostgreSQL.
- Tour leaders can create and publish tours.
- Users can complete simulated bookings.
- Bookings are stored in PostgreSQL.
- User dashboards show saved bookings.
- Tour leader dashboards show booking counts.
- Remaining capacity updates correctly.
- Data persists after restarting the application.
- All mandatory demonstration scenarios work.
- Setup instructions are documented.
- The project can be recorded in a presentation video.

### Most Important Requirement

**Deliver a complete, presentable, working demonstration — NOT a large unfinished product.**

A smaller application with a polished UI, real database integration, and a few reliable end-to-end workflows is much better than a large application with many incomplete features.

Do not sacrifice presentation readiness to implement unnecessary functionality.

---

## 15. Mandatory Claude Code Workflow

### Before Every Implementation Task

1. Read `PROJECT_SPEC.md`.
2. Inspect relevant repository files.
3. Inspect current Git status.
4. Understand the existing implementation before modifying it.
5. Read the required design references before UI work.
6. **Grill Me is mandatory before every implementation, modification, bug-fix, or refactoring task.**
7. Use Grill Me to clarify task-specific ambiguities before writing code.
8. Do not ask questions already answered in this specification.
9. Before coding, briefly report:
   - Task scope.
   - Expected affected files.
   - Completion criteria.

### During Implementation

- This specification is the source of truth.
- Do not introduce an admin role or admin panel.
- Do not expand the project beyond the defined MVP.
- Do not add paid services without explicit approval.
- Inspect dependencies before adding new ones.
- Implement UI first, then functionality.
- Keep code clean and maintainable.
- Avoid unnecessary refactoring.
- Enforce permissions and business rules server-side.
- Never describe mocked functionality as real functionality.
- Clearly identify the simulated payment process.
- Run relevant tests and checks after meaningful changes.

### Git Workflow

- Use a separate branch for each feature or bug fix.
- Examples:
  - `UI/homepage`
  - `UI/tour-listing`
  - `UI/tour-details`
  - `UI/dashboard`
  - `feature/authentication`
  - `feature/tour-management`
  - `feature/tour-booking`

- Commit and push after each completed feature or bug fix.
- Use simple and descriptive commit messages.
- Open a Pull Request for each feature when possible.
- Never merge into `master` or the primary branch.
- The user reviews and merges Pull Requests.

Never claim that a commit, push, or PR succeeded unless it actually did.

### End-of-Task Report

After each task, report:

- What was implemented.
- Which files changed.
- Which tests/checks were executed.
- Which parts remain mocked or incomplete.
- Git branch and commit status.
- Push and PR status.
- Whether the implementation stayed within this specification.

---

## 16. Final Instruction

Keep the project small, focused, and presentable.

The goal is to demonstrate that the application concept works:

- Users can discover tours.
- Tour leaders can create tours.
- Users can book tours.
- The database stores the information.
- Both dashboards reflect the same underlying data.

## 17. Direct UI Implementation & Design Skills

### No Separate Design Files

Do NOT create separate design deliverables or intermediate design files.

Specifically:

- Do not create `.dc.html` files.
- Do not create standalone HTML mockups.
- Do not create separate design prototypes outside the Next.js application.
- Do not spend time creating design documents before implementation.

Implement the actual UI directly inside the existing Next.js project.

The Next.js application itself is the design and implementation environment.

Build the real pages and components directly in the project, using the existing application structure and SCSS setup.

### Mandatory Design Skills

You MUST use the following installed skills when designing and implementing the UI:

1. **Impeccable**
2. **Emil Kowalski — UI/UX and Animation Skills**

Before implementing UI components or pages:

- Locate the actual installed skill instructions.
- Read and understand their relevant guidelines.
- Apply their principles throughout the implementation.
- Use their guidance for visual hierarchy, typography, spacing, layout, interaction design, animations, and micro-interactions.

Do not simply mention these skills in your implementation report. Their principles must be reflected in the actual UI.

If a skill is unavailable, report it instead of pretending to have used it.

### Anti-AI-Slop Requirements

The UI must NOT look like generic AI-generated website templates.

Avoid common AI-generated design patterns, including:

- Generic hero sections with predictable layouts.
- Excessive gradients and glowing effects.
- Unnecessary glassmorphism.
- Random decorative elements.
- Excessive rounded cards and pill-shaped buttons.
- Repetitive card-based layouts.
- Unnecessary animations.
- Generic dashboard layouts with no visual identity.
- Inconsistent spacing and typography.
- Components that look like default UI library examples.

Instead:

- Make intentional design decisions.
- Establish a consistent visual identity.
- Use typography and spacing deliberately.
- Create clear visual hierarchy.
- Design components around their actual purpose.
- Use animations only when they improve interaction or visual communication.
- Pay attention to small interaction details.
- Maintain consistency across all pages.
- Make the interface feel designed by a skilled human product designer.

### Implementation Priority

The priority is to build a polished, functional interface directly inside Next.js.

Do not waste development time producing separate design artifacts.

Every UI implementation task should result in actual, usable application pages and components.

**Do not build an entire tourism business platform. Build a convincing, functional university project that can be demonstrated in a video.**

End of specification.
