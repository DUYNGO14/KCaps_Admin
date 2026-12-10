# Next.js template

This is a Next.js template with shadcn/ui.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button"
```

## Local admin authentication

Copy `.env.example` to `.env.local`, set `AUTH_TOKEN_SECRET` to a random secret of at least 32 characters, and provide `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_NAME`, and `INITIAL_ADMIN_PASSWORD` before the first app start. Use a unique password with at least 12 characters. The first server connection to the local SQLite database creates that admin account; later changes to the bootstrap variables do not reset existing accounts.

Authentication data is stored in `.data/auth.sqlite`. Sign in with the bootstrap admin, then create staff accounts from **Nhân viên**. This SQLite setup is for one local machine and is not suitable for serverless or multi-instance deployment.

## AI description suggestions

To enable AI analysis for product descriptions, set `OPENAI_API_KEY` in the server environment. You can optionally set `OPENAI_MODEL`. If the key is not configured, rule-based analysis remains available and the AI mode reports that configuration is missing.
