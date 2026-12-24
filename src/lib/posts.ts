import { getCollection } from 'astro:content';
import { showDrafts } from './data';

/** Approved posts, newest first. Drafts mode adds the unapproved ones at the end. */
export const getPosts = async () =>
  (await getCollection('blog', (p) => showDrafts || p.data.approved)).sort(
    (a, b) => (b.data.publishedOn?.getTime() ?? 0) - (a.data.publishedOn?.getTime() ?? 0),
  );
export const formatDate = (date: Date) =>
  new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
