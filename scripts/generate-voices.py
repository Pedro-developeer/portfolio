#!/usr/bin/env python3
"""
Free Bilingual Neural Voice Generator for Astronauta Pedro (PT-BR & EN-US).
Default provider: Microsoft Edge Neural TTS (100% free, zero API key required).
Optional provider: ElevenLabs API (auto-enabled if ELEVENLABS_API_KEY is set).

Usage:
  python3 scripts/generate-voices.py
"""

import asyncio
import json
import os
import urllib.request
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "audio"

# Free neural male voices (warm, youthful, natural)
PT_VOICE = os.environ.get("PSX_VOICE_PT", "pt-BR-AntonioNeural")
EN_VOICE = os.environ.get("PSX_VOICE_EN", "en-US-AndrewNeural")

PT_RATE = "+6%"
PT_PITCH = "+6Hz"
EN_RATE = "+3%"
EN_PITCH = "+0Hz"

ELEVENLABS_API_KEY = os.environ.get("ELEVENLABS_API_KEY", "").strip()
ELEVENLABS_VOICE_ID = os.environ.get("ELEVENLABS_VOICE_ID", "pNInz6obpgDQGcFmaJgB")

# Natural spoken scripts optimized for expressive prosody and acronym pronunciation
SPOKEN_SCRIPTS = {
    "earth-launchpad": {
        "pt": (
            "Oi! Eu sou o Astronauta Pedro, desenvolvedor mobile, "
            "e esse aqui é o meu perfil espacial. "
            "Role para cima para decolar comigo da Terra até o topo da Lua "
            "e conhecer a minha trajetória!"
        ),
        "en": (
            "Hey! I'm Astronaut Pedro, a mobile developer, "
            "and this is my space portfolio. "
            "Scroll up to launch with me from Earth all the way to the top of the Moon "
            "and explore my journey!"
        ),
    },
    "stratosphere-origin": {
        "pt": (
            "Atravessando a estratosfera! "
            "Tudo começou na PUC Goiás, em Análise e Desenvolvimento de Sistemas, "
            "onde conquistei o primeiro lugar no primeiro Hacka PUC, "
            "dando origem ao aplicativo PetWiz."
        ),
        "en": (
            "Crossing the stratosphere! "
            "It all began at PUC Goiás in Systems Analysis and Development, "
            "where I won first place at the first Hacka PUC, "
            "sparking the PetWiz mobile app."
        ),
    },
    "orbit-stack": {
        "pt": (
            "Órbita baixa atingida! "
            "Aqui flutuam as tecnologias que uso no dia a dia: "
            "Flutter e Dart desde dois mil e vinte e dois, Clean Architecture, "
            "Server-Driven UI, testes Golden, Swift, Kotlin e publicação nas lojas."
        ),
        "en": (
            "Low orbit reached! "
            "Orbiting around us is my daily tech arsenal: "
            "Flutter and Dart since twenty twenty-two, Clean Architecture, "
            "Server-Driven UI, Golden Tests, Swift, Kotlin, and app store releases."
        ),
    },
    "career-belt": {
        "pt": (
            "Subindo pelo cinturão da minha carreira: "
            "passei pela Ubistart, Megaleios e Sankhya no projeto BIA dois ponto zero. "
            "Hoje atuo na Avanade para o Grupo XP, "
            "evoluindo um Design System white-label para mais de quinze segmentos e soluções antifraude."
        ),
        "en": (
            "Climbing through my career belt: "
            "from Ubistart, Megaleios, and Sankhya on the BIA two point zero project, "
            "to Avanade for Grupo XP Inc., evolving a white-label Design System "
            "for over fifteen industries and anti-fraud solutions."
        ),
    },
    "nebula-projects": {
        "pt": (
            "Entramos na nebulosa dos meus projetos autorais! "
            "O Kiwi Manga, com mais de cinquenta mil downloads na Google Play, "
            "o Wealt para finanças pessoais, "
            "e o DojoFlow, projeto open source no GitHub."
        ),
        "en": (
            "Entering the nebula of my independent apps! "
            "Kiwi Manga with over fifty thousand downloads on Google Play, "
            "Wealt for personal finance, "
            "and DojoFlow, an open-source project on GitHub."
        ),
    },
    "lunar-codec": {
        "pt": (
            "Sinal de rádio detectado em órbita lunar! "
            "Ao longo dessa jornada, trabalhei com gestores, professores e engenheiros incríveis "
            "que deixaram recomendações sobre a nossa colaboração."
        ),
        "en": (
            "Radio signal detected in lunar orbit! "
            "Along this mission, I worked with awesome managers, professors, and engineers "
            "who shared recommendations about our teamwork."
        ),
    },
    "moon-contact": {
        "pt": (
            "Pouso lunar concluído! Chegamos ao topo da Lua. "
            "Foi um prazer conhecer você nessa viagem. "
            "Se quiser saber mais sobre mim ou conversar sobre um novo desafio, "
            "acesse o meu LinkedIn logo aqui!"
        ),
        "en": (
            "Lunar landing complete! We made it to the top of the Moon. "
            "It was a pleasure meeting you on this journey. "
            "If you want to know more or talk about a new challenge, "
            "reach out on my LinkedIn right here!"
        ),
    },
}


def generate_elevenlabs(text: str, out_path: Path) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{ELEVENLABS_VOICE_ID}"
    payload = json.dumps(
        {
            "text": text,
            "model_id": "eleven_multilingual_v2",
            "voice_settings": {"stability": 0.45, "similarity_boost": 0.78},
        }
    ).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=payload,
        headers={
            "xi-api-key": ELEVENLABS_API_KEY,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        out_path.write_bytes(resp.read())
    print(f"✓ [ElevenLabs] {out_path.relative_to(ROOT)} ({out_path.stat().st_size // 1024} KB)")


async def generate_edge(text: str, voice: str, rate: str, pitch: str, out_path: Path) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    last_err = None
    for attempt in range(1, 4):
        try:
            comm = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
            await comm.save(str(out_path))
            if out_path.stat().st_size > 1024:
                print(f"✓ [EdgeNeural] {out_path.relative_to(ROOT)} ({out_path.stat().st_size // 1024} KB)")
                return
        except Exception as err:
            last_err = err
            await asyncio.sleep(1.0 * attempt)
    raise RuntimeError(f"Failed to generate {out_path}: {last_err}")


async def main() -> None:
    sem = asyncio.Semaphore(3)

    async def run_item(sector_id: str, lang: str, text: str) -> None:
        out_path = OUT_DIR / lang / f"{sector_id}.mp3"
        async with sem:
            if ELEVENLABS_API_KEY:
                await asyncio.to_thread(generate_elevenlabs, text, out_path)
            else:
                voice = PT_VOICE if lang == "pt" else EN_VOICE
                rate = PT_RATE if lang == "pt" else EN_RATE
                pitch = PT_PITCH if lang == "pt" else EN_PITCH
                await generate_edge(text, voice, rate, pitch, out_path)

    jobs = []
    for sector_id, texts in SPOKEN_SCRIPTS.items():
        jobs.append(run_item(sector_id, "pt", texts["pt"]))
        jobs.append(run_item(sector_id, "en", texts["en"]))

    await asyncio.gather(*jobs)
    provider = "ElevenLabs" if ELEVENLABS_API_KEY else f"Edge Neural Free ({PT_VOICE} / {EN_VOICE})"
    print(f"\nDone! Generated {len(jobs)} tracks via {provider}.")


if __name__ == "__main__":
    asyncio.run(main())
