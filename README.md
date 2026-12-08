# A5
## Authors
Names: Xinyu Zhang, Yilin Shen

Emails: zhangx60@uci.edu, yilis15@uci.edu

Note: the README template uses the word "app" to mean the "website" OR "mobile app" you build for this project.

## Project Basics
1. What framework(s) did you use?
Angular 17 (a website, generated with the Angular CLI). We did not use a UI component library: all styling, including the 3D gallery, is plain CSS. Data comes from the Art Institute of Chicago public API.



2. How can we run your app? Let us know any packages that need to be installed, what folder to start in, and either what file to open or what command(s) to run.

You needto use Node.js (version 18, 20 or 22). No API key is needed.
Input: 
cd gallery
npm install
npx ng serve
in your terminal then open http://localhost:4200 webpage.
On the first visit the gallery is empty. Click **Try sample exhibition** to walk through three built-in paintings right away, or go to **Curate** to search the museum's collection and add your own.

** Noticed** If searching shows "Could not reach the museum", the museum's Cloudflare protection may be blocking your network or browser. Try to use **Try sample exhibition** button because it is still works without the museum's API.

3. How long, in hours, did it take you to complete this assignment?
Xinyu Zhang: 1+3+3+6+5+1+4 = 23
Yilin Shen: 4+2+1+3+5+2 = 17

4. What online resources did you consult when completing this assignment? List specific URLs, and cite example queries given to any AI tools.
https://api.artic.edu/docs/
https://iiif.io/api/image/2.1/
https://v17.angular.io/docs
https://developer.mozilla.org/en-US/docs/Web/CSS/perspective
https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API
https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog
https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Referrer-Policy
https://fonts.google.com

AI usage: 
"Searching shows 'Could not reach the museum' and the request returns 403. Why?"
"Give me some color palettes; I like the Louvre's red rooms with gold."
"How can I combine multiple search filters in a single request to the Art Institute of Chicago API?"
"How can I create a 3D gallery room using CSS without Three.js?"
"How can I use the Web Speech API to read artwork descriptions?"
"How can I make the lighting in the room look more natural?"


5. What classmates or other individuals did you consult as part of this assignment? What did you discuss?
This project is complete by Xinyu and Yilin only.


## Requirements
### Overall
6. How many assignment points do you believe you completed (replace the *'s with your numbers)?

10/10
- 1/1 Styling
- 1/1 Re-used Component
- 1/1 Multiple pages
- 2/2 Interactivity
- 3/3 Advanced feature
- 2/2 Use of design/ accessibility principle (1 base + 1 bonus)
- 2/2 Overall compelling submission (1 base + 1 bonus)

### Part 1: Styling
7. In a couple of sentences, describe what **styling** you applied to your app to differentiate it from your framework's default components. Make sure to point out your colors, font, and other CSS property.

The whole site is styled after the Louvre's red rooms (Salle Rouge). All color theme are defined once as CSS variables in `gallery/src/styles.css`.Using Cormorant Garamond (a classic serif) for titles, plaques and the gallery walls, and Inter for body text, both from Google Fonts. The gallery itself is built entirely from CSS 3D transforms (`perspective`, `translate3d`, `rotateY` / `rotateX`); layered `linear-gradient`s draw the gilded moldings, the gold-lined coffered ceiling and the walnut parquet floor; `radial-gradient` spotlights light each painting; and `box-shadow`s make the gilded frames.



### Part 2: Basic features
In a couple of sentences each, describe your app's ...

8. re-usable components.
- **app-header**: the site title and navigation, shown on every page and the current page is highlighted in gold.
- **app-artwork-card**: one artwork with its image, title, artist, date and an Add & Remove button. It is reused for every search result on Curate and for every work on My exhibition.
- **app-painting-frame**: one painting in a gilded frame with a museum plaque. It is reused for every painting hung in the 3D gallery.


9. pages.
Multiple paged are used in differenct propose.
- **Home Page**: the 3D gallery of your exhibition, with a focus view for each painting.
- **Curate**: search the museum's collection and add works to your exhibition.
- **Artwork detail**: a large image and full information for one artwork.
- **My exhibition**: rename the exhibition, reorder works and write a curator's note for each one.
- **List view**: the same exhibition as a plain, screen-reader-friendly list.


10. interactive feature(s).
- **Search and filter** the collection by keyword, theme, style, artist and a year range.
- **Curate**: add and remove works (one button that switches between Add and Remove), reorder them, write a curator's note for each, and rename the exhibition. Everything is saved automatically.
- **Walk through the gallery** with W / S or the arrow keys, step sideways with A / D, turn with <- and ->, use the mouse wheel, or use the on-screen buttons on a touch screen.
- **Zoom in**: click a painting (or press Enter for the nearest one). The camera turns to face it and a card shows its details, with Previous / Next buttons and a **Listen** button that reads it aloud.
- **Sample exhibition** on an empty gallery fills it with three famous paintings.



### Part 3: Advanced feature
11. What advanced feature did your app implement? In **about a paragraph**, describe the feature, making sure to justify how it meaningfully impacts the user experience.

Our advanced feature is using a real public API: **the Art Institute of Chicago's collection API**. When you search on the Curate page, our app sends your keyword plus all the filters you picked (theme, style, artist, and years) to the museum in one request, and the museum sends back matching paintings. When you open a painting's detail page, we make a second request to get more information about that one artwork, and all the pictures load straight from the museum's image server. We also save your exhibition (the title, the paintings you picked, their order, and your notes) in the browser, so it is still there when you come back or refresh the page. We think this really changes the experience: instead of walking past the same few pictures every time, you can pick from over 100,000 real artworks and build a gallery that is yours. Getting the API to work was harder than we expected. At first every search failed with a "403 Forbidden" error, because the museum's website was blocking requests that came from our localhost page. We figured this out by testing requests in the browser console, and fixed it with one line in index.html that stops the browser from sending where the request came from. We also made the search give up after 10 seconds with a clear message instead of loading forever, and we added a "Try sample exhibition" button with three paintings stored inside our app, so you can still try the 3D gallery even if the museum's site is down.

### Part 4: Design & accessibility
12. In about a paragraph, describe the design or accessibility principle that your app demonstrates, making sure to justify both **WHY that principle mattered** to prioritize for your app specifically, and HOW that principle is demonstrated in your app's functionality.

We focused on **accessibility**, and also on **responsive design**. **Why accessibility mattered for our app:** the main feature is a 3D gallery that you look at and move around in, and that is exactly the kind of thing that leaves some people out: **people who can't see the screen well, people who only use a keyboard, and people who feel sick from moving animations**. We didn't want the coolest part of our app to be the part some people can't use. **How we did it:** First, every painting has a **"Listen" button** that reads the title, artist, date, the museum's description of the picture, and your own note out loud using the browser's built-in voice. Second, there is a **"List view"** that shows the whole exhibition as a simple list, which works well with screen readers and lets anyone skip the 3D part. The link to it is **always on screen, on computers and on phones**. Third, **you can do everything with just the keyboard**: walk, turn, press Enter to look closer at a painting, use the arrow keys to go to the next one, and press Esc to go back. Buttons **keep their keyboard focus** after you press them, and every button shows **a clear outline** when it is selected. We also use **the museum's image descriptions as alt text**, and if your computer is set to **"reduce motion"**, the camera jumps instead of sliding. **For responsive design**, phones don't have a keyboard, so the gallery shows **on-screen arrow buttons**, the detail card **slides up from the bottom**, the menu fits on small screens, and the gallery **always fills the screen** under the header.