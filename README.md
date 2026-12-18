# Instagram Content Calendar

A monthly planner for Instagram content. Plan Reels, Carousels, Stories and Lives on a month grid, with a title, caption draft and status for each post.

## Features

- Month view with previous and next navigation
- Four post types, each with its own colour: Reel, Carousel, Story, Live
- Four statuses: Idea, Drafting, Ready, Posted
- Add, edit and delete posts (click a post, or use the **+** on a day)
- Drag posts between days
- Filter by type and by status
- Counter showing how many posts are planned this month
- Posts saved in the browser's localStorage, so they remain after a reload

## Run locally

You need Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the address Vite prints (usually http://localhost:5173).

## Build

```bash
npm run build
```

This creates a static site in `dist/`. Preview it with `npm run preview`.

## Where your data is stored

Posts are saved in **localStorage** under the key `instagram-calendar:posts:v1`, in the browser you use.

- Data does not sync between devices or browsers.
- Clearing site data or browser history removes the posts. Export or back up important content elsewhere.
- Each visitor to your portfolio has their own separate calendar.

The storage logic lives in `src/lib/storage.js`. If you later want cloud sync (for example, Supabase), replace only the `loadPosts` and `savePosts` functions. The rest of the app doesn't need to change.

## Customise it

- **Colours and post types:** edit `TYPES` in `src/lib/constants.js`. The legend and chips update automatically.
- **Statuses:** edit `STATUSES` in the same file.
- **Look and feel:** edit `src/styles.css`. Colours are CSS variables at the top of the file, and dark mode is included.
- **Title and description:** edit `index.html`.

## Deploy

### Vercel or Netlify (recommended)

1. Push this project to a GitHub repository.
2. Import the repository in Vercel or Netlify.
3. Use these settings:
   - Build command: `npm run build`
   - Output directory: `dist`
4. Deploy. You'll get a public URL.

### GitHub Pages

1. Set `base` in `vite.config.js` to your repository name, for example `base: '/instagram-content-calendar/'`.
2. Run `npm run build`.
3. Publish the `dist/` folder with GitHub Pages, or use the `gh-pages` package.

## Add it to your portfolio

- **Link:** add a button or project card that links to the deployed URL.
- **Embed:** place an iframe where you want it to appear:

  ```html
  <iframe src="https://your-app.vercel.app" width="100%" height="800" style="border:0;border-radius:12px" title="Instagram Content Calendar"></iframe>
  ```

- **Subfolder:** if your portfolio is static, copy the contents of `dist/` into a folder such as `/calendar/`, and set `base: '/calendar/'` before building.

## Project structure

```
index.html              Entry page
src/
  main.jsx              React entry point
  App.jsx               Month grid, filters, counter, drag-and-drop
  styles.css            Styles and dark mode
  components/
    Chip.jsx            A post shown on a day
    PostForm.jsx        Add, edit and delete modal
  lib/
    constants.js        Post types and statuses
    storage.js          localStorage load and save
```

## Notes

- The posts created in the Claude-hosted version are not moved automatically. Re-enter them, or export them from that page if you need them.
- This project has not been run or built in a browser yet. Check it with `npm run dev` and `npm run build` before deploying.
