🏨 Motel & Restaurant Management System
Roles & Responsibilities Document

Version 1.0 – Operational Governance Draft

1. Overview

    This document defines the responsibilities, permissions, and operational boundaries of each user role within the Motel & Restaurant Management Platform.

    The system operates on a multi-level role hierarchy:

    Super Admin (Platform Owner)

    Hotel Admin (Single Motel/Hotel Manager)

    Motel Cashier (Front Desk / Reception)

    Restaurant Cashier (Restaurant Counter)

    (Optional Future Roles: Housekeeping / Accountant)

    The goal is to ensure:

    Operational clarity

    Proper separation of duties

    Financial integrity

    Audit transparency

    Secure system governance

2. Super Admin
(Platform Owner / Head Office Governance)
Purpose

The Super Admin governs the entire platform across all motels/hotels. This role has unrestricted access to all tenants and system configurations.

Core Responsibilities
2.1 Platform Governance

Create, update, suspend, or delete motel/hotel accounts.

Define global VAT defaults.

Define receipt formatting rules and numbering standards.

Enforce operational and security policies.

2.2 Tenant (Hotel) Management

Register new motels/hotels.

Assign or create the first Hotel Admin.

Modify motel branding (logo, name, currency).

2.3 Platform User Oversight

Create platform-level users.

Assign users to specific motels.

Reset credentials or PINs.

Disable compromised or inactive users.

2.4 Consolidated Reporting

View total sales across all motels.

View:

Motel revenue

Restaurant revenue

Combined totals

Generate daily/weekly/monthly platform reports.

Export reports (CSV / PDF).

2.5 Audit & Risk Control

Access full audit logs across all motels.

Investigate suspicious activities.

Override actions if required.

2.6 Data Safety

Trigger platform backups.

Ensure data recovery readiness.

Super Admin Access Scope

✔ All motels
✔ All users
✔ All rooms
✔ All stays
✔ All restaurant orders
✔ All payments
✔ All receipts
✔ All audit logs

3. Hotel Admin
(Motel-Level Manager)
Purpose

The Hotel Admin manages operations within a single motel/hotel, including both motel and restaurant operations.

Core Responsibilities
3.1 Operational Control

Monitor room occupancy.

Manage room status:

Available

Occupied

Cleaning

Reserved

Maintenance

Oversee active stays.

3.2 Master Data Management
Rooms

Create/edit room types.

Set default room rates.

Configure room rate overrides.

Define room status.

Restaurant Menu

Create/edit categories.

Add/edit menu items.

Set prices.

Toggle availability.

3.3 Hotel User Management

Create Motel Cashiers.

Create Restaurant Cashiers.

Reset PINs.

Disable users.

3.4 Financial Oversight

View motel-only reports.

View restaurant-only reports.

View combined hotel totals.

Review:

Partial payments

Outstanding balances

Daily settlement summaries

3.5 Approval Authority

Approve voids/refunds above defined threshold.

Approve rate overrides.

Approve checkout overrides.

Approve discount adjustments.

3.6 Compliance & Audit

Review hotel-level audit logs.

Ensure receipts are properly generated.

Investigate discrepancies.

Hotel Admin Access Scope

✔ All rooms
✔ All guests
✔ All stays
✔ All payments
✔ All restaurant orders
✔ All reports (hotel-level)
✔ Hotel audit logs
✖ Cannot access other motels

4. Motel Cashier
(Front Desk / Reception)
Purpose

Handles all motel room operations including check-in, check-out, and room payments.

Core Responsibilities
4.1 Guest Check-In

Register guest details:

Full name

Phone number

ID/Passport (optional)

Assign available room.

Confirm check-in datetime.

Lock nightly rate.

Change room status to "Occupied".

4.2 Stay Monitoring

View active stays.

Update expected checkout (if permitted).

Report maintenance issues.

4.3 Check-Out Process

Confirm checkout datetime.

System calculates:

Number of nights

Total charge

Accept payment:

Cash

Card

M-Pesa

Print motel receipt.

Mark room as "Cleaning".

4.4 Payment Handling

Accept partial payments (deposit).

Record payment method.

Track outstanding balance.

4.5 Customer Service

Reprint receipts.

Provide invoice breakdown.

Escalate exceptional cases to Admin.

Restrictions

✖ Cannot edit room prices
✖ Cannot modify historical transactions
✖ Cannot access restaurant module
✖ Cannot void transactions without approval

5. Restaurant Cashier
(Restaurant Counter)
Purpose

Handles all restaurant order processing and payment collection.

Core Responsibilities
5.1 Order Processing

Create new order.

Select menu items.

Input quantities.

System auto-calculates:

Subtotal

VAT (if enabled)

Total

Generate order number.

5.2 Payment Collection

Accept payment immediately.

Print restaurant receipt.

5.3 Order Corrections

Void order before payment (policy dependent).

Request Admin approval for refund after payment.

5.4 Reporting (Limited)

View daily restaurant totals.

View order history.

Restrictions

✖ Cannot access motel module
✖ Cannot edit menu pricing
✖ Cannot access hotel financial summary
✖ Cannot modify historical orders without approval

6. Optional Future Roles
6.1 Housekeeping / Cleaner
Purpose

Manages room readiness workflow.

Responsibilities

Mark room from "Cleaning" → "Available"

Flag room as "Maintenance"

Restrictions

✖ No access to payments
✖ No access to guest financial data

6.2 Accountant / Auditor
Purpose

Financial oversight without operational permissions.

Responsibilities

View payments and receipts.

Export reports.

Review audit logs.

Perform end-of-day reconciliation.

Restrictions

✖ Cannot check-in guests
✖ Cannot create orders
✖ Cannot modify master data

7. Governance Principles

To ensure system integrity:

7.1 Separation of Duties

Cashiers collect payments.

Admin approves voids/refunds.

Super Admin oversees global compliance.

7.2 Audit Logging

Every critical action must be logged:

Rate override

Checkout override

Refund

Void

User creation

User disable

Price change

7.3 Financial Integrity

Receipts must never be deleted.

Refunds must generate traceable reversal records.

Locked rates must not change historical invoices.

8. Summary Role Hierarchy
SUPER_ADMIN
    ↓
HOTEL_ADMIN
    ↓
MOTEL_CASHIER      RESTAURANT_CASHIER

Each role inherits only necessary permissions and cannot exceed assigned operational boundaries.