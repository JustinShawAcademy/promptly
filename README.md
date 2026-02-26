## 1: Setup
### Setting up the Next.js project
Using the [Next.js Quick start](https://nextjs.org/docs/app/getting-started/installation#quick-start), to start a project, run:
```bash
npx create-next-app@16.1.6 --yes
```
> Note: you could use `npx create-next-app@lastest` to use the lastest version of what's out in the time you're reading this. However, I will be using version 16.1.6

After running the bash above, the `package.json` should look like this:
```json
{
  "name": "promptly",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint"
  },
  "dependencies": {
    "next": "16.1.6",
    "react": "19.2.3",
    "react-dom": "19.2.3"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "babel-plugin-react-compiler": "1.0.0",
    "eslint": "^9",
    "eslint-config-next": "16.1.6",
    "tailwindcss": "^4",
    "typescript": "^5"
  }
}
```

### Setting up shadcn components
Reading the [shadcn introduction](https://ui.shadcn.com/docs), it notes that it is not a component library, rather how we are going to build our own component library. 

To [install](https://ui.shadcn.com/docs/installation) the latest version of shadcn, run:
```bash
npx shadcn@latest init
```
> Note: you can check what version is the latest for you by running npx shadcn@latest --verion. The version that I am using is `3.8.5`

Select the `Neural` color in the wizard. After intallation, there will be a few changes to our repo.
- `package.json` will add and change some depenacies
- `src/global.css` will modify, adding variables we can use in our project and well as dark mode rules
- `components.json` is added
- `src/lib/utils.ts` is added
    - It has a `cn` function that we can use whenever we need to safely merge or add dynamic tailwind classes

Now adding [components](https://ui.shadcn.com/docs/components), we're going to add the [button](https://ui.shadcn.com/docs/components/radix/button) component first.
To do so, run:
```bash
npx shadcn@latest add button
```
Now we can find the button component in `src/components/ui/button.tsx`. 

The cool things about shadcn components are that they're open code meaning they are able for us to modify and build as much as we want. They're not bundeld in a Node.js package.

To run our app:
```bash
npm run dev
```
and then we can open `localhost:3000` to see our app.

Now let's modify `src/app/page.tsx` to see some changes. To add our own code, we delete everything in `page.tsx` and add
```jsx
import React from 'react'

const Page = () => {
  return (
    <div className="text-rose-500">Page</div>
  )
}

export default Page
```
Now in `localhost:3000`, we see the red text page in the top right of the screen.

Now we want to add all shadcn components. To do so, run:
```bash
npx shadcn@lastest add --all
```

That's it for initialing and getting the project started. We can save it to git:








