import { Link, useParams } from 'react-router-dom';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { posts } from '../posts';
import cv from '../assets/Mahmoud_Elsayed_DFIR_CV.pdf';
import portrait from '../assets/portfolio_image.jpg';
import WireframeAnimation from '../components/WireframeAnimation';

const certificate = id => 'https://p.ost2.fyi/certificates/' + id;
const milestones = [
  ['November 2026', 'Investigated the NIKKE launcher compromise', 'Correlated launcher logs, Windows events, and a shadow copy on my own PC.', '/blog/nikke-launcher-investigation'],
  ['October 5, 2026', 'Symbolic Analysis', 'OpenSecurityTraining2 · Reverse Engineering 3201', certificate('5e0811b2e0304c6998e4eb9cc5f7900c')],
  ['September 29, 2026', 'Introductory Ghidra', 'OpenSecurityTraining2 · Debuggers 1102', certificate('ecba64a102234ce49be5530083d80e58')],
  ['September 28, 2026', 'x86-64 Assembly', 'OpenSecurityTraining2 · Architecture 1001', certificate('d1c44ceb03964f3ab98c9630c71c4e3f')],
  ['2026–present', 'Game Security Testing Intern', 'Al Arcade · Android multiplayer and client-side security testing.'],
  ['July–October 2025', 'Android Pentesting & Reverse Engineering Intern', 'Fixed Solutions · Static and runtime APK analysis.', 'https://github.com/birdbox219/Android-penetration-testing-report-'],
  ['2025–present', 'Game Development Instructor', 'FCAI Game Dev Community · Cairo University.'],
  ['2024–2028 (expected)', 'B.Sc. in Computer Science', 'Faculty of Computers & AI · Cairo University.'],
];
function PostCard({post}) {
  return <Link className="post-card" to={'/blog/' + post.slug}><div className="meta">{post.topic} <span>·</span> <time dateTime={post.date}>10 Dec 2026</time></div><h2>{post.title}</h2><p>{post.intro}</p></Link>;
}
export function Home() {
  return <main className="reading-page home"><section className="hero"><div className="hero-copy"><p className="meta">DFIR Engineer | Reverse Engineering</p><h1>Mahmoud<br/>Elsayed Musa</h1><p className="lead">I investigate Windows incidents, reverse engineer Android applications, and build forensic tools.</p><div className="actions"><Link className="button" to="/blog">Browse the blog</Link><a href={cv} download>Download CV</a></div></div><div className="wire" aria-hidden="true"><WireframeAnimation/></div></section><section><h2 className="section-label">Featured investigation</h2><PostCard post={posts[0]}/></section></main>;
}
export function Blog() {
  return <main className="reading-page"><h1>Blog</h1><div className="post-list">{posts.map(post => <PostCard key={post.slug} post={post}/>)}</div></main>;
}
export function Article() {
  const { slug } = useParams();
  const post = posts.find(item => item.slug === slug);
  if (!post) return <Missing/>;
  return <main className="reading-page article"><Link to="/blog" className="back">All articles</Link><p className="meta">{post.topic} · <time dateTime={post.date}>10 Dec 2026</time></p><h1>{post.title}</h1><div className="prose"><Markdown remarkPlugins={[remarkGfm]} components={{table: ({children}) => <div className="table-scroll" tabIndex="0" role="region" aria-label="Evidence timeline"><table>{children}</table></div>}}>{post.body}</Markdown></div><Link className="back end" to="/blog">Back to blog</Link></main>;
}
export function Timeline() {
  return <main className="reading-page"><h1>Timeline</h1><ol className="milestones">{milestones.map(([date,title,detail,url]) => <li key={title}><div className="meta">{date}</div><h2>{title}</h2><p>{detail}</p>{url && (url.startsWith('/') ? <Link to={url}>Read the investigation</Link> : <a href={url}>{url.includes('certificates') ? 'View certificate' : 'Read the assessment'}</a>)}</li>)}</ol></main>;
}
export function About() {
  return <main className="reading-page"><h1>About</h1><div className="about-grid"><div className="prose"><p>I’m Mahmoud Elsayed Musa, a computer science student at Cairo University. I started in game development, building multiplayer systems in Unity and teaching C# and debugging.</p><p>At Fixed Solutions, I examined Android applications using static analysis and runtime instrumentation. At Al Arcade, I test how multiplayer games handle sessions, synchronized state, and client-side trust.</p><p>My current focus is Windows forensics and reverse engineering. On this site I document what I found, how I checked it, and which questions the available evidence leaves open.</p><h2>Training</h2><p>My coursework includes FOR500, FOR508, and FOR610. My <Link to="/timeline">timeline</Link> includes my OpenSecurityTraining2 certificates in assembly, Ghidra, and symbolic analysis.</p><div className="actions"><a href={cv} download>Download CV</a><a href="https://birdbox774.itch.io/">Earlier games on itch.io</a></div></div><img className="portrait" src={portrait} alt="Mahmoud Elsayed Musa"/></div></main>;
}
export function Missing() {
  return <main className="reading-page"><h1>Page not found</h1><Link to="/blog">Browse the blog</Link></main>;
}
