# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in **妈妈今天做啥菜 (FamilyMenu)**, please **do not** disclose it in a public GitHub issue.

Instead, report it privately via **GitHub Security Advisories** ("Security" → "Advisories" → "Report a vulnerability" in this repository). Include:
- A clear description of the vulnerability and potential impact;
- Steps to reproduce or a minimal proof of concept;
- Suggested remediation if you have one.

We will acknowledge your report promptly and coordinate a fix before public disclosure.

## Privacy, Cloud & Food Safety Practices

- **Local-First by Default**: Meal plans, headcount settings, dietary preferences, and shopping checklists are stored locally on-device (`uni` storage / browser `localStorage`). Without a configured CloudBase environment ID, no cloud requests are sent.
- **WeChat & CloudBase Credential Hygiene**:
  - Never commit real WeChat AppSecrets, CloudBase SecretId/SecretKey, `.env`, `.env.local`, or `project.private.config.json`.
  - If you enable CloudBase multi-device sync, enforce server-side authentication and `familyId` membership/role verification inside cloud functions — never trust client-supplied `OPENID` values, and keep default-deny database rules (`cloudbase/database.rules.json`) enabled.
- **Food Safety & Allergen Disclaimer**: Built-in recipes and allergen tags are curated references for everyday home cooking and do not constitute medical or nutritional advice. Actual condiment formulations (e.g., soy sauce, sauces) and cross-contact risks vary by brand and kitchen — always check real product labels carefully when managing food allergies.
