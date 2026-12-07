// import { defineConfig } from 'vite';
// import react from '@vitejs/plugin-react';

// const port = Number(process.env.PORT) || 10000;

// export default defineConfig({
// 	plugins: [react()],
// 	preview: {
// 		host: '0.0.0.0',
// 		port,
// 		strictPort: true,
// 	},
// });



import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: ['pradeep-enterprises-project-5.onrender.com']
  },
  preview: {
    allowedHosts: ['pradeep-enterprises-project-5.onrender.com']
  }
})
