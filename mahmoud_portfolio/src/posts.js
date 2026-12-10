import nikke from './posts/nikke-launcher-investigation.md?raw';
import plaso from './posts/plaso-rust-accelerator.md?raw';

export const posts = [
  {
    slug: 'nikke-launcher-investigation',
    topic: 'Windows forensics',
    date: '2026-11-06',
    intro: 'Two launcher logs recorded a download and an agent startup less than a second apart. A Windows shadow copy preserved the earlier trail.',
    markdown: nikke,
  },
  {
    slug: 'plaso-rust-accelerator',
    topic: 'Forensic engineering',
    date: '2026-12-10',
    intro: 'Where Rust fits in a Python timeline processor, and how to check that the exported evidence still agrees.',
    markdown: plaso,
  },
].map(post => {
  const [heading, ...body] = post.markdown.trim().split('\n');
  const displayDate = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(post.date));
  return { ...post, displayDate, title: heading.replace(/^# /, ''), body: body.join('\n') };
});
