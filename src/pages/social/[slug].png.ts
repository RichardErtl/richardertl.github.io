import type { APIRoute, GetStaticPaths } from 'astro';
import { site } from '../../data/site';
import { articleTypeLabels, getArticles } from '../../lib/articles';
import { getProjects } from '../../lib/projects';
import { socialImage } from '../../lib/social-image.mjs';

export const getStaticPaths = (async () => {
  const articles = await getArticles();
  const projects = await getProjects();
  return [
    { params: { slug: 'default' }, props: { title: site.headline, kicker: 'Engineering journal' } },
    ...articles.map((article) => ({
      params: { slug: article.id },
      props: { title: article.data.title, kicker: articleTypeLabels[article.data.type] },
    })),
    ...projects.flatMap(({ id, data }) =>
      data.social ? [{ params: { slug: `project-${id}` }, props: { title: data.name, ...data.social } }] : [],
    ),
  ];
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const png = await socialImage(props);
  return new Response(png, { headers: { 'content-type': 'image/png' } });
};
