// src/pages/_app.tsx
import type { AppProps } from 'next/app';
// @ts-ignore: global CSS import handled by Next.js
import '../styles/globals.css';

export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}