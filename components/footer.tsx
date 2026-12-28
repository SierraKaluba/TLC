import Image from "next/image";
import Link from "next/link";
import MemberCount from "@/components/member-count";

export default function FooterSection() {
  return <footer className="site-footer">
    <div className="footer-inner">
      <Link className="footer-logo" href="/home" aria-label="TLC, accueil"><Image src="/Logo%20TLC%20d%E2%80%99intelligence%20dor%C3%A9e.png" alt="TLC — Moins de données, plus d’intelligence" width={340} height={340}/></Link>
      <p className="footer-note">TLC rassemble <MemberCount /> membres autour de la recherche Tradition Learning, du développement de tllib et du projet TL Studio. Une communauté scientifique à vocation internationale.</p>
      <nav className="footer-links" aria-label="Navigation de pied de page">
        <div className="footer-link-group"><strong>Explorer TLC</strong><Link href="/home">Accueil</Link><Link href="/about">&#192; propos</Link><Link href="/community">Contributeurs</Link><Link href="/events">&#201;v&#233;nements</Link><Link href="/blog">Actualit&#233;s</Link></div>
        <div className="footer-link-group"><strong>Recherche &amp; produits</strong><Link href="/projects">Tous les projets</Link><Link href="/resources/tradition-learning">Tradition Learning</Link><Link href="/resources/tllib">tllib</Link><Link href="/tl-studio">TL Studio</Link></div>
        <div className="footer-link-group"><strong>Ressources &amp; contact</strong><Link href="/resources">Nos travaux</Link><Link href="/join">Devenir membre</Link><Link href="/contact">Nous contacter</Link><a href="mailto:contact@traditionlearning.org">contact@traditionlearning.org</a></div>
      </nav>
      <div className="footer-bottom"><span>&#169; {new Date().getFullYear()} TLC &#8212; Tradition Learning Community</span><Link href="https://github.com/Tradition-Learning-Community" target="_blank" rel="noreferrer">GitHub &#8599;</Link></div>
    </div>
  </footer>;
}
