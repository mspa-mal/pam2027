# PAM 2027 website

Static website for the Paediatric Anaesthesia Meeting 2027 (10–12 June 2027, SunMed Convention Centre, Sunway Medical Centre). Plain HTML, CSS and JavaScript; no build step is needed to host it.

## Publish on GitHub Pages

1. Create a new repository on GitHub, for example `pam2027`.
2. Upload everything in this folder to the repository root (drag the files into **Add file > Upload files**). Keep the `assets` folder structure and the empty `.nojekyll` file.
3. In the repository, open **Settings > Pages**. Under **Build and deployment**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
4. The site goes live at `https://<your-username>.github.io/pam2027/` within a few minutes.
5. Optional: to use your own domain, enter it under **Settings > Pages > Custom domain** and add the DNS records GitHub shows.

## Pages

| File | Content |
|---|---|
| `index.html` | Home: rotating hero, key dates, abstract countdown, who should attend |
| `about.html` | Theme, organiser, who should attend, 1st Announcement |
| `programme.html` | Scientific programme (placeholder) and pre-conference workshops |
| `abstracts.html` | Tabs: Call for abstracts (`#call`), Abstract instructions (`#instructions`), Template and submission (`#submit`) |
| `registration.html` | Fee table, workshop fees, registration form link and QR code |
| `venue.html` | Map and venue details |
| `sponsors.html` | Organiser, collaborators, supporter, industry placeholder |
| `contact.html` | Secretariat contacts |

## Updating content

- **Abstract template:** replace `assets/docs/PAM2027_Abstract_Submission_Template.docx` with the final version, keeping the same file name.
- **1st Announcement:** replace `assets/docs/PAM2027_First_Announcement.pdf`; the preview image is `assets/img/first-announcement-preview.jpg`.
- **Abstract deadline countdown:** the date is in `index.html` in `data-countdown="2027-04-30T23:59:59+08:00"`. After the deadline the block switches to "Abstract submission is closed."
- **Registration link:** search all pages for `forms.gle/ghq9J6YtEGgksopm8`.
- **Programme, speakers, hotels:** edit the placeholder text in `programme.html` and `venue.html`.
