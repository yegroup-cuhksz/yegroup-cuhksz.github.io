import type { Publication } from './content';

function tex(text: string) {
  return text
    .replace(/[&%$#_{}]/g, '\\$&')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (digits) => {
      const mass = [...digits].map((digit) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(digit)).join('');
      return `$^{${mass}}$`;
    });
}

export function citation(item: Publication) {
  const { hostname, pathname } = new URL(item.url);
  const doi = pathname.match(/\/(10\.\d{4,9}\/.+)$/i)?.[1];
  const arxiv = hostname === 'arxiv.org' && pathname.startsWith('/abs/')
    ? pathname.slice('/abs/'.length)
    : undefined;
  const venue = item.venue.match(/^(.+?) (\d+),? ([A-Za-z0-9-]+) \(\d{4}\)$/);
  const abbreviated = item.authors.match(/^(.+?) et al\.(?: \((.+)\))?$/);
  const fields: Record<string, string> = {
    title: `{${tex(item.title)}}`,
    author: abbreviated
      ? `${tex(abbreviated[1])} and others`
      : tex(item.authors.replace(/, (?:and )?/g, ' and ')),
    year: String(item.year),
  };
  if (abbreviated?.[2]) fields.collaboration = tex(abbreviated[2]);
  if (venue) {
    fields.journal = tex(venue[1]);
    fields.volume = venue[2];
    fields.pages = venue[3].replace(/-+/g, '--');
  } else if (arxiv) {
    fields.archivePrefix = 'arXiv';
    fields.eprint = arxiv;
    fields.howpublished = `arXiv:${arxiv}`;
  } else {
    fields.howpublished = tex(item.venue);
  }
  if (doi) fields.doi = doi;
  fields.url = item.url;

  const lines = Object.entries(fields).map(([key, value]) => `  ${key} = {${value}}`);
  return {
    label: doi ? 'DOI' : arxiv ? 'arXiv' : 'Publisher',
    href: doi ? `https://doi.org/${doi}` : item.url,
    bibtex: `@${venue ? 'article' : 'misc'}{${item.id},\n${lines.join(',\n')}\n}`,
  };
}
