# My admin

React, TypeScript and Tailwind CSS. The layout, six themes, dark mode, right-to-left, languages, roles, a login page and one sample page are ready.

## Run

```
npm install
npm run dev
npm run build
```

## Add a page

1. Copy `src/pages/HomePage.tsx` to a new file and change it.
2. Register it in `src/configuration/pages.ts`.
3. Add a link in `src/configuration/navigation.ts`.

## Change

| What | Where |
| --- | --- |
| Name and logo | `src/components/navigation/Logo.tsx`, `public/logo.png`, `index.html` |
| Signed-in user | `src/services/session.ts` |
| Roles and which pages they open | `src/services/access.ts` |
| Languages | `src/i18n/` |
| Colours, radius and fonts | `src/themes/` |

Hiding a page by role is a convenience for people. Check the role in your API as well.

To add a component or plugin from the full template, copy its folder from `src/components` or `src/plugins`, with the files it imports.
