# HTML, CSS, Bootstrap & JavaScript Projects

A collection of front-end web projects I built while practicing responsive layouts, clean CSS structure, and interactive UI components. All four sites use plain HTML, CSS, and JavaScript with no frameworks or build steps required.

Built by **Hitagya Jain** ([@you-fr-hitagya](https://github.com/you-fr-hitagya)).

## Folder Structure

```text
.
├── Eventify-Website/               # Event discovery & booking page (Bootstrap 5.3)
│   ├── index.html
│   ├── style.css
│   └── images/
├── ExploreX/                       # Travel & adventure landing page in pure HTML & CSS
│   ├── index.html
│   ├── style.css
│   └── images/
├── food-delivery-assignment/       # Restaurant listing page in pure HTML & CSS (CraveBite)
│   ├── index.html
│   ├── style.css
│   └── images/
├── MediNearby-Website/             # Medicine delivery landing page (HTML, CSS & Vanilla JS)
│   ├── index.html
│   ├── styles.css
│   ├── script.js
│   ├── favicon.svg
│   └── icons/
├── .gitignore
└── README.md
```

## Quick Comparison

| Project | Built With | Main Focus |
| :--- | :--- | :--- |
| [Eventify Website](./Eventify-Website/) | Bootstrap 5.3, Custom CSS, JS | Grid layouts, theme customization, and interactive modals |
| [Food Delivery Assignment](./food-delivery-assignment/) | Pure HTML5 & CSS3 | Flexbox cards, `@keyframes` animations, and responsive breakpoints |
| [MediNearby Website](./MediNearby-Website/) | HTML5, CSS3, Vanilla JS | Mobile-first CSS tokens, DOM state updates, and accessible UI widgets |
| [ExploreX Website](./ExploreX/) | Pure HTML5 & CSS3 | Multi-section Flexbox layout, gradients, `@keyframes` float, and responsive breakpoints |

---

## 1. [Eventify Website](./Eventify-Website/)

A responsive homepage for discovering and booking local events such as concerts, tech workshops, marathons, and food festivals.

- **Files:** `index.html` covers the 8 main sections (navbar, hero, category cards, upcoming events, featured *Event of the Month*, benefits, organizer banner, and footer), `style.css` overrides the Bootstrap theme colors (`#6546D7` purple, `#FF8A45` orange) and hover states, and `images/` holds the 8 event photos.
- **What I worked on:** Setting up a responsive Bootstrap 5.3 grid, customizing Bootstrap CSS variables (`--bs-primary`, `--bs-secondary`, `--bs-light`) without breaking utility classes, and wiring up four Bootstrap modals (Login, Sign Up, Organizer, and Event Registration) with a small script that fills in the selected event name and ticket price automatically.

## 2. [Food Delivery Assignment](./food-delivery-assignment/)

A responsive restaurant listing page (**CraveBite**) written entirely in standard HTML5 and CSS3, without any external libraries.

- **Files:** `index.html` contains a sticky header, a hero banner, a 6-card restaurant grid showing offers, ratings, and delivery times, plus a footer. `style.css` handles the layout, animations, and mobile styles, and `images/` holds the 6 cuisine photos.
- **What I worked on:** Building a wrapping Flexbox card grid that shifts from 3 columns on desktop to 2 on tablets (`max-width: 992px`) and 1 on phones (`max-width: 767px`), writing entrance animations with `@keyframes`, and using CSS selectors like `:nth-child(odd)`, `:first-child`, `::before`, `::after`, and `::first-letter` to style headings, underlines, and a `"Featured"` badge without extra HTML markup.

## 3. [MediNearby Website](./MediNearby-Website/)

A responsive landing page for **MediNearby**, an 18-minute local medicine delivery concept.

- **Files:** `index.html` lays out the hero, problem/prescription preview, 3-step workflow, service scope, pricing cards, FAQ accordion, and waitlist forms. `styles.css` defines the color palette (`#0D261F` pine green and `#FAF6EE` ivory), spacing scale, and breakpoints (`640px` and `900px`). `script.js` handles all client-side interactions and `localStorage` waitlist saving, while `favicon.svg` and `icons/` provide the site icons.
- **What I worked on:**
  - Writing mobile-first CSS with custom variables, `prefers-reduced-motion` support, `:focus-visible` outlines, and layout safeguards down to `320px`.
  - Building interactive features in plain JavaScript inside a single IIFE: a live medicine search and pack-quantity comparison card, a toggleable handwritten-vs-structured prescription preview, a 4-step delivery tracker with distance filters, synced waitlist forms with email validation and a follow-up survey stored in `localStorage`, and scroll-reveal animations using `IntersectionObserver`.

## 4. [ExploreX Website](./ExploreX/)

A responsive travel and adventure landing page (**ExploreX**) built with pure HTML5 and CSS3.

- **Files:** `index.html` structures all 7 sections (sticky navbar, split hero with stats, 3 destination cards for Manali, Goa, and Jaipur, 3 feature cards, a promotional offer banner, a newsletter signup form, and a dark footer). `style.css` handles all gradients, hover transitions, animations, and responsive rules, while `images/` contains the 4 travel photos.
- **What I worked on:** Combining Flexbox section layouts with CSS gradients, a continuous `@keyframes floating` hero image animation, `:nth-child(2)` card highlighting, decorative `::before` and `::after` pseudo-elements (star marker on destination cards and corner circles on the offer banner), icon rotation and scale hover effects, and mobile breakpoints at `768px` and `480px`.

---

## Viewing Locally

Since all four sites are static, you can run them right away:

```bash
git clone https://github.com/you-fr-hitagya/HTML-CSS-BOOTSTRAP_skills_display.git
cd HTML-CSS-BOOTSTRAP_skills_display
python3 -m http.server 8080
```

Then open any project in your browser:
- `http://localhost:8080/Eventify-Website/`
- `http://localhost:8080/food-delivery-assignment/`
- `http://localhost:8080/MediNearby-Website/`
- `http://localhost:8080/ExploreX/`

---

## Author & Credits

- **Hitagya Jain**
- GitHub: [@you-fr-hitagya](https://github.com/you-fr-hitagya)
- Email: [hitagya0806@gmail.com](mailto:hitagya0806@gmail.com)
