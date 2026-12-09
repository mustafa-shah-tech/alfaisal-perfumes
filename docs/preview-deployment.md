# Preview and production configuration

For the Netlify design preview, set NEXT_PUBLIC_DESIGN_PREVIEW=true and redeploy. Leave Firebase credentials unset for a design-only preview. A banner identifies sample content. Admin sign-in and inquiry persistence are unavailable.

For production set NEXT_PUBLIC_DESIGN_PREVIEW=false, configure the client's Firebase web app values from .env.example, provision the administrator claim and deploy verified rules. Rebuild after changing public environment variables. Never include service-account credentials in NEXT_PUBLIC variables. Sample data must be replaced with approved content before launch. Free image hosting and production deployment are separate tasks.
