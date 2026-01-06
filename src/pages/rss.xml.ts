import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

export async function GET(context) {
  const posts = (await getCollection('blog', ({ data }) => !data.draft))
    .sort(
      (a, b) =>
        new Date(b.data.pubDate).valueOf() -
        new Date(a.data.pubDate).valueOf()
    );

  return rss({
    title: 'My Blog',
    description: 'A personal technical blog',
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.pubDate,
      description: post.data.description,
      link: `/blog/${post.slug}`,
    })),
  });
}