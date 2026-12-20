# Deployment and lead email setup

This project has no hosting or service accounts configured yet. Do not add API keys to Git or paste them into chat. The `.env*` files are ignored by `.gitignore`.

## 1. Prepare a GitHub repository

1. Create or sign in to your GitHub account.
2. Create a **private** empty repository for this project.
3. In the project folder, initialize Git if it is not already a repository, make a commit under your own Git identity, add the GitHub remote, and push the `main` branch. Check `git status` first to confirm `.env.local`, `node_modules`, and `.next` are not included.

The project folder currently sits inside a different Git working tree, so verify the Git root before pushing. Do not push `C:\Users\Pooja kharmale` as the repository root.

## 2. Create the Supabase database

1. Create a Supabase project and wait for its database to be ready.
2. Open the SQL Editor and run [`supabase/schema.sql`](supabase/schema.sql).
3. Copy the project URL and create a server-only **Secret** API key. The older service-role key is also supported.
4. Keep the key private. It bypasses row-level security and must never be prefixed with `NEXT_PUBLIC_` or placed in client-side code.

## 3. Set up Resend email

1. Create a Resend account and add a domain you control.
2. Add the DNS records Resend supplies and wait for the domain to verify.
3. Create an API key with sending-only access for that domain.
4. Use a `From` address under the verified domain, such as `Tokenwise <audit@your-domain>`.

Without a verified sending domain and API key, lead storage can still work but confirmation email will report as unavailable. Do not use a personal address or another organization's domain without permission.

## 4. Deploy with Vercel

1. Create or sign in to Vercel and import the private GitHub repository.
2. Leave the detected Next.js build settings at their defaults.
3. Add these project environment variables in Vercel. Mark the keys as secrets and select Production (and Preview only if you intend to test with real data there):

   - `SUPABASE_URL`
   - `SUPABASE_SECRET_KEY` (or legacy `SUPABASE_SERVICE_ROLE_KEY`)
   - `RESEND_API_KEY`
   - `RESEND_FROM_EMAIL`
   - `NEXT_PUBLIC_SITE_URL` (the deployed site origin, for example `https://your-project.vercel.app`)

4. Deploy, then redeploy whenever environment variables change.

## 5. Verify before sharing

- Open `/analyze` and run an audit with sample values.
- Check that an entered renewal date appears in the report and that the page says no reminder is scheduled.
- Check the share link contains no contact fields and remember that its encoded values are readable by anyone who has the link.
- Submit one lead using your own address and confirm the row is stored in Supabase and the email arrives from your verified sender.
- Confirm the optional Credex marketing box is unchecked by default and that the required confirmation consent is separate.
- Check the production URL and social preview before putting the link in the assignment form.

Do not enter real team data into Preview deployments unless you configured equivalent access controls and service secrets for that environment.
