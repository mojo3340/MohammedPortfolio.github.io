# Deploy your Leadership References page

Target URL: https://mohammedh.com/references/

## Files

- references/index.html — complete, standalone portfolio. It contains all HTML, CSS, JavaScript and reference text; no framework, build process, API, images or external scripts are needed.
- DEPLOYMENT.md — these instructions (do not publish this file).

## Deploy on an existing website

1. Extract this ZIP.
2. Open your existing website's hosting file manager, FTP/SFTP client, or static site repository.
3. Copy the entire references folder into the existing website's public document root (often public_html, www, htdocs, or the site's static output directory). Do not replace your existing homepage or other files.
4. If your host serves index.html automatically, the page will be available at https://mohammedh.com/references/. If it doesn't, configure a directory index or route /references/ to references/index.html.
5. Add a navigation link in your main site wherever appropriate: <a href="/references/">Leadership References</a>.
6. Test the live URL in a signed-out/incognito browser, on desktop and mobile; check the source/theme filters, full recommendations, print button and external LinkedIn links.

## If your site uses a framework or CMS

- Static site or traditional web hosting: use the references directory as supplied.
- Next.js or a similar framework: use its static/public assets folder or route /references/ to this page; preserve any hosting-specific route configuration.
- WordPress or another CMS: the file can be uploaded to the web root via the host's file manager. If the CMS intercepts /references/, configure the hosting route or create a dedicated page/template that serves the standalone HTML. Do not paste the entire HTML document into a CMS rich-text editor; it may strip scripts and styles.
- Git-based hosting: add references/index.html to the part of your repository that is actually published, then commit and deploy via your existing workflow.

## Updating

Replace references/index.html with the updated version and deploy through your existing hosting workflow. Your CV link stays the same.

## Privacy and search visibility

The page includes a noindex, nofollow robots meta tag to discourage search engine indexing. Anyone who knows the URL can still access or share the page unless your website has authentication. The portfolio excludes private contact details and signatures; original signed reference letters are not included. Review the recommendations and ensure you are comfortable making these excerpts and transcriptions available to prospective employers.

## Suggested CV link label

Leadership References | mohammedh.com/references/

The URL above is a proposed deployment path, not a verified live URL.
