# Shaadi Sites · Wedding Website Builder (Kalash)

## Desktop pe kaise rakhein

Cloud agent aapke Windows Desktop pe seedha nahi likh sakta. Zip download karke extract karein:

```text
C:\Users\<AapkaNaam>\Desktop\Shaadi-Sites-Wedding-Website-Builder
```

Phir PowerShell:

```powershell
cd $env:USERPROFILE\Desktop\Shaadi-Sites-Wedding-Website-Builder
npm install
copy .env.example .env.local
npm run dev
```

Open http://localhost:3000 — Login → Continue with demo.

## GitHub check

Abhinav ke accounts pe pehle se **wedding/Kalash SaaS repo nahi mila**.
Public reference (inspiration): https://github.com/andikaputradev/wedding-invitation

Jab aap empty repo bana dein (`shaadi-sites-wedding-website-builder`), URL chat mein bhej dein — agent push kar dega.

## Secrets

Zaroori nahi. Local `.data/db.json` se kaam chalega. Razorpay/Supabase optional.
