"use client";

import { useEffect, useState } from "react";
import { Quote } from "lucide-react";
import exampleData from "@/data/community-voices.json";
import "./official-work.css";

type Voice = { id?: string; name: string; profile: string; text: string; avatar?: string };

const examples: Voice[] = exampleData;

export default function CommunityVoices() {
  const [voices, setVoices] = useState(examples);

  useEffect(() => {
    let active = true;
    fetch("/api/data/community-voices", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return null;
        const data: unknown = await response.json();
        if (!Array.isArray(data)) return null;
        return data.filter((item): item is Voice => typeof item === "object" && item !== null && !Array.isArray(item)
          && typeof item.name === "string" && typeof item.profile === "string" && typeof item.text === "string");
      })
      .then((data) => { if (active && data !== null) setVoices(data); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  return (
    <section className="section tlc-voices" aria-labelledby="tlc-voices-title">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">PARCOURS ILLUSTRATIFS</span>
          <h2 className="section-title" id="tlc-voices-title">Des raisons différentes de rejoindre TLC.</h2>
          <p className="section-copy">Recherche, programmation, études : chacun peut trouver une façon de participer aux travaux de la communauté.</p>
        </div>
        {voices.length > 0 && <div className="tlc-voices-window"><div className="tlc-voices-track">
          {[...voices, ...voices].map((voice, index) => (
            <article className="tlc-voice-card" key={`${voice.id || voice.name}-${index}`} aria-hidden={index >= voices.length}>
              <Quote size={25} aria-hidden="true" className="tlc-voice-quote-icon" />
              <blockquote>« {voice.text} »</blockquote>
              <div className="tlc-voice-person">
                {voice.avatar ? <img className="tlc-voice-initial object-cover" src={voice.avatar} alt="" /> : <span className="tlc-voice-initial" aria-hidden="true">{voice.name.trim().slice(0, 1).toUpperCase()}</span>}
                <div><strong>{voice.name}</strong><span>{voice.profile}</span></div>
              </div>
            </article>
          ))}
        </div></div>}
        <p className="tlc-voices-note">Parcours illustratifs ou témoignages publiés avec l’accord de leurs auteurs. Le contenu peut être modifié depuis l’administration.</p>
      </div>
    </section>
  );
}
