# Portfolio deployment

The static site uses the custom domain in `CNAME` (currently `www.mohammedh.co`). No build step is required.

- Keep the six HTML pages, both PDFs, `assets/`, `images/` and `CNAME` together at the publishing root. Preserve filename case.
- The recommendations page at `/references/` depends on shared files in the parent directory. Deploy the site together.
- Edit recommendations in `assets/js/references-data.js`. The homepage features Pratik first and has an HTML fallback for visitors without JavaScript.
- Career dates use YYYY-MM in `index.html`. Omit the end date for a current role.

## Before publishing

Check the menu, CV, carousel and all four reports on desktop and mobile. Test the recommendations filters and print preview. Open external links while signed out.

The site is public. The recommendations page has no robots exclusion tag. The homepage also loads the reference records, including the full letters. Only publish material suitable for public access.
