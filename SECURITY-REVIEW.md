# Security review

The storefront uses Supabase row-level security and explicit administrator grants. Product writes and storage uploads require an administrator. Order updates are limited to the status column and a database trigger checks allowed transitions. The browser uses a publishable key.

The December 2026 review removed unused browser-role table privileges. Keep server-side payment secrets outside the repository and rotate any secret shared in chat. Review Supabase Auth rate limits and enable leaked-password protection in the dashboard if available on your plan.

Supabase still flags signed-in access to several privileged functions. Checkout and voucher functions intentionally require signed-in access and validate the caller and inputs internally. Review those functions and their grants when changing checkout. Private payment tables have RLS enabled without public policies by design.

No web service can be guaranteed breach-proof. Keep dependencies updated, review audit logs and test access with a non-admin account after changes.
