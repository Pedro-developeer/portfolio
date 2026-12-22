#!/usr/bin/env python3
"""
Free Bilingual Neural Voice Generator for Pedro Henrique's Portfolio (PT-BR & EN-US).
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

PT_VOICE = os.environ.get("PSX_VOICE_PT", "pt-BR-AntonioNeural")
EN_VOICE = os.environ.get("PSX_VOICE_EN", "en-US-AndrewNeural")

PT_RATE = "+5%"
PT_PITCH = "+4Hz"
EN_RATE = "+2%"
EN_PITCH = "+0Hz"

ELEVENLABS_API_KEY = os.environ.get("ELEVENLABS_API_KEY", "").strip()
ELEVENLABS_VOICE_ID = os.environ.get("ELEVENLABS_VOICE_ID", "pNInz6obpgDQGcFmaJgB")

# Executive, outcome-driven guided tour scripts synced with the 6 chapters
SPOKEN_SCRIPTS = {
    "earth-launchpad": {
        "pt": (
            "Olá, eu sou o Pedro Henrique, engenheiro mobile. "
            "Projeto Design Systems white-label e arquiteturas Server-Driven UI "
            "para mais de quinze segmentos do Grupo XP, "
            "e levo produtos mobile próprios do conceito a mais de cinquenta mil downloads."
        ),
        "en": (
            "Hi, I'm Pedro Henrique, a mobile engineer. "
            "I architect white-label Design Systems and Server-Driven UI across fifteen-plus Grupo XP verticals, "
            "and ship independent mobile products past fifty thousand downloads."
        ),
    },
    "career-belt": {
        "pt": (
            "Na Avanade para o Grupo XP, escalo componentes white-label, Server-Driven UI, "
            "testes Golden e camadas críticas de prevenção a fraudes. "
            "Antes disso, conduzi entregas centrais no BIA dois ponto zero da Sankhya, "
            "mantive apps iOS nativos em Swift e modernizei arquiteturas Flutter na Megaleios e Ubistart."
        ),
        "en": (
            "At Avanade for Grupo XP, I scale white-label Design System components, Server-Driven UI, "
            "Golden Tests, and critical anti-fraud layers. "
            "Previously, I delivered core modules for Sankhya BIA two point zero, "
            "maintained native Swift iOS apps, and modernized Flutter architectures at Megaleios and Ubistart."
        ),
    },
    "nebula-projects": {
        "pt": (
            "Em produtos autorais, idealizei, arquitetei e publiquei o Kiwi Manga, "
            "que ultrapassou cinquenta mil downloads orgânicos na Google Play. "
            "Também desenvolvo o aplicativo de finanças pessoais Wealt "
            "e mantenho o DojoFlow em código aberto no GitHub."
        ),
        "en": (
            "On the product side, I conceived, architected, and launched Kiwi Manga "
            "past fifty thousand organic Google Play downloads. "
            "I also build the Wealt personal finance app "
            "and maintain DojoFlow open-source on GitHub."
        ),
    },
    "orbit-stack": {
        "pt": (
            "Minha engenharia combina Flutter, Dart, Swift e Kotlin com Clean Architecture, "
            "Server-Driven UI, testes automatizados de widget e Golden, "
            "observabilidade com Dynatrace e esteiras completas até a App Store e Google Play."
        ),
        "en": (
            "My engineering practice pairs Flutter, Dart, Swift, and Kotlin with Clean Architecture, "
            "Server-Driven UI, automated Widget and Golden testing, "
            "Dynatrace observability, and end-to-end delivery to the App Store and Google Play."
        ),
    },
    "lunar-codec": {
        "pt": (
            "Ao longo dessa trajetória, recebi recomendações diretas de gestores de projeto, "
            "engenheiros e professores, além da formação em Análise e Desenvolvimento de Sistemas "
            "na PUC Goiás e do primeiro lugar no primeiro Hacka PUC."
        ),
        "en": (
            "Along the way, I've earned direct endorsements from project managers, "
            "engineers, and faculty, backed by my Systems Analysis and Development degree "
            "at PUC Goiás and a first-place hackathon win."
        ),
    },
    "moon-contact": {
        "pt": (
            "Chegamos ao topo da Lua. "
            "Se você busca um engenheiro mobile focado em escala, arquitetura e resultado de produto, "
            "vamos conversar pelo LinkedIn ou e-mail logo aqui."
        ),
        "en": (
            "We've reached the Lunar Summit. "
            "If you're looking for a mobile engineer focused on scale, architecture, and product outcomes, "
            "let's connect on LinkedIn or email right here."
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
    sem = asyncio.Semaphore(1)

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
            await asyncio.sleep(0.4)

    jobs = []
    for sector_id, texts in SPOKEN_SCRIPTS.items():
        jobs.append(run_item(sector_id, "pt", texts["pt"]))
        jobs.append(run_item(sector_id, "en", texts["en"]))

    await asyncio.gather(*jobs)
    provider = "ElevenLabs" if ELEVENLABS_API_KEY else f"Edge Neural Free ({PT_VOICE} / {EN_VOICE})"
    print(f"\nDone! Generated {len(jobs)} tracks via {provider}.")


if __name__ == "__main__":
    asyncio.run(main())
