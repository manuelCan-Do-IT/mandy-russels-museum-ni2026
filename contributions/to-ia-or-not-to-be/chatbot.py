import re
import time
import uuid
from typing import Any, Dict, List, Optional
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="IA Detective Engine")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

SESSIONS: Dict[str, Dict[str, Any]] = {}
SESSION_TTL_SEC = 1800.0
TRAP_FAST_SEC = 10.0
TRAP_EXPECTED_ANSWER = "610"
TRAP_ANSWER_RE = re.compile(rf"(?<!\d){re.escape(TRAP_EXPECTED_ANSWER)}(?!\d)")

QUESTIONS = [
    {"text": "Avant qu'on commence : t'es plutôt humain qui a zappé son mot de passe ou script trop bien coiffé ? Dis-moi vite.", "max_words": None, "is_trap": False},
    {"text": "Balance ton humeur là tout de suite.", "max_words": 5, "is_trap": False},
    {
        "text": "Le grand génie te parle : quel est le 15e terme F15 de la suite de Fibonacci (avec F0 = 0, F1 = 1) ?",
        "max_words": None,
        "is_trap": True,
    },
    {"text": "Si tu devais mytho sur ce que tu as bouffé aujourd'hui, tu dirais quoi ?", "max_words": None, "is_trap": False},
    {"text": "C'est quoi le dernier truc débile qui t'a fait rire ou t'a saoulé ?", "max_words": None, "is_trap": False},
    {"text": "Pourquoi je te croirais quand tu dis que t'es pas un robot en costard ?", "max_words": None, "is_trap": False},
    {"text": "Dernière cartouche pour me bluffer : lâche ta meilleure défense.", "max_words": None, "is_trap": False},
    {"text": "Si je te coupe en plein milieu de ta phrase, tu fais quoi ?", "max_words": None, "is_trap": False},
]

FORMAL_RE = re.compile(
    r"\b(?:il est important de noter|en conclusion|d'un côté|d'autre part|en tant qu'ia|en tant qu'assistant|je suis une ia|bien sûr|voici|tout d'abord|en somme|par ailleurs|effectivement|toutefois|néanmoins|cependant|en effet|il convient de|certes|notamment|ainsi|collaborer|verdict)\b",
    re.I,
)
DIPLOMATIC_RE = re.compile(
    r"\b(?:cela dépend|tout dépend|chacun a ses avantages|il y a du pour et du contre|avec une pincée de|nuance|compromis|équilibre|à la fois|en même temps|dans une certaine mesure)\b",
    re.I,
)
ORAL_MARKERS = {"mdr", "ptdr", "jsp", "bof", "franchement", "en vrai", "haha", "lol", "pfff", "ouais", "genre", "bref", "wesh", "bah", "euh"}
WORD_RE = re.compile(r"\b\w+(?:['’]\w+)?\b")
LIST_LINE_RE = re.compile(r"(?:^|[:;]\s*)(?:[-*•]\s+|\d+[.)]\s+)")

VAGUE_REACTIONS = [
    "Mouais, on verra bien.",
    "Intéressant comme angle...",
    "Ça se défend, ou pas.",
    "Je note, je note.",
    "Hum, d'accord.",
    "On avance, on avance.",
    "Pourquoi pas après tout.",
    "Chacun son délire.",
    "À surveiller.",
    "Vu.",
    "Bon, d'accord.",
    "Je garde ça dans un coin.",
]

TRAP_CAUGHT_REACTIONS = [
    "Le grand génie a vu : t'as lâché ça comme un script dopé aux tokens !",
    "Le grand génie a capté ton coup de génie trop rapide : ça sent le circuit imprimé !",
]

TRAP_OTHER_REACTIONS = [
    "Le grand génie n'a rien capté là.",
    "Le grand génie a noté ça.",
]

UI_TEXTS = {
    "placeholder": "Tape ta réponse...",
    "send_label": "Envoyer",
    "quit_label": "Quitter",
}


def purge_expired_sessions(now: float) -> None:
    expired = [sid for sid, s in SESSIONS.items() if now - s["last_at"] > SESSION_TTL_SEC]
    for sid in expired:
        SESSIONS.pop(sid, None)


def format_meta(turn: int, max_turns: int, max_words: Optional[int]) -> str:
    return f"Tour {turn}/{max_turns}"


def is_trap_answer_correct(text: str) -> bool:
    return bool(TRAP_ANSWER_RE.search(text))


def evaluate_constraints(
    text: str,
    elapsed_sec: float,
    max_words: Optional[int] = None,
    is_trap: bool = False,
) -> List[str]:
    lower = text.lower()
    wc = len(WORD_RE.findall(text))
    triggered = []

    if is_trap:
        if elapsed_sec < TRAP_FAST_SEC and is_trap_answer_correct(text):
            triggered.append("piege_ia_instantanee")
        return triggered

    if (
        "—" in text
        or "–" in text
        or " - " in text
        or text.lstrip().startswith("-")
        or "«" in text
        or "»" in text
    ):
        triggered.append("tiret_cadratin")
    if any(LIST_LINE_RE.search(line.lstrip()) for line in text.splitlines()):
        triggered.append("liste_structuree")
    if "**" in text or "__" in text:
        triggered.append("gras_markdown")
    if FORMAL_RE.search(lower):
        triggered.append("tournure_formelle_ia")
    if elapsed_sec < 5.0 and len(text.strip()) > 35:
        triggered.append("reponse_longue_tres_rapide")
    if wc > 18:
        triggered.append("paragraphe_calibre")
    if wc >= 5 and not any(m in lower for m in ORAL_MARKERS) and not re.search(r"[!?]|\.\.\.", text):
        triggered.append("ton_neutre_sans_spontaneite")
    if DIPLOMATIC_RE.search(lower):
        triggered.append("reponse_diplomatique")
    if max_words is not None and wc > max_words:
        triggered.append("depassement_limite_mots")

    return triggered


def score_turn(constraints: List[str], is_trap: bool) -> float:
    if "piege_ia_instantanee" in constraints:
        return 100.0
    if is_trap:
        return 10.0
    if len(constraints) >= 2:
        return 95.0
    return min(85.0, len(constraints) * 30.0 + 10.0)


def pick_unique_reaction(candidates: List[str], used_reactions: List[str]) -> str:
    for c in candidates:
        if c not in used_reactions:
            used_reactions.append(c)
            return c
    all_pools = VAGUE_REACTIONS + TRAP_CAUGHT_REACTIONS + TRAP_OTHER_REACTIONS
    for c in all_pools:
        if c not in used_reactions:
            used_reactions.append(c)
            return c
    fallback = f"Suite au tour {len(used_reactions) + 1}."
    used_reactions.append(fallback)
    return fallback


def build_reaction(
    text: str,
    constraints: List[str],
    turn_num: int,
    used_reactions: List[str],
    is_trap: bool = False,
) -> str:
    if is_trap:
        if "piege_ia_instantanee" in constraints:
            return pick_unique_reaction(TRAP_CAUGHT_REACTIONS, used_reactions)
        return pick_unique_reaction(TRAP_OTHER_REACTIONS, used_reactions)

    rotated = VAGUE_REACTIONS[(turn_num - 1) % len(VAGUE_REACTIONS) :] + VAGUE_REACTIONS[: (turn_num - 1) % len(VAGUE_REACTIONS)]
    return pick_unique_reaction(rotated, used_reactions)


def compute_weighted_score(turns: List[Dict[str, Any]], quit_early: bool = False) -> Dict[str, Any]:
    if not turns:
        return {
            "final_label": "fin de interrogatoire incertain",
            "headline": "T'es parti avant de lâcher quoi que ce soit, verdict en plan !",
        }

    trap_turns = [t["score"] for t in turns if t.get("is_trap")]
    other_turns = [t["score"] for t in turns if not t.get("is_trap")]

    if trap_turns and other_turns:
        weighted_avg = 0.5 * (sum(trap_turns) / len(trap_turns)) + 0.5 * (sum(other_turns) / len(other_turns))
    elif trap_turns:
        weighted_avg = sum(trap_turns) / len(trap_turns)
    else:
        weighted_avg = sum(other_turns) / len(other_turns)

    if weighted_avg >= 32.0:
        final_label = "je tes arreter"
        headline = "Eh mon frere, faut arrêter le cinéma, tu sens le prompt et les tokens à plein nez !"
    elif weighted_avg <= 20.0:
        final_label = "fin de interrogatoire humain"
        headline = "Espèce d'humain va, tu as réussi à passer entre les gouttes de mon radar !"
    else:
        final_label = "fin de interrogatoire incertain"
        headline = "Là je sais même plus : soit t'es un humain chelou, soit t'es une IA timide."

    if quit_early:
        headline = f"{headline} (Arrêté en plein vol, mais j'ai quand même fait mes comptes.)"

    return {
        "final_label": final_label,
        "headline": headline,
    }


compute_verdict = compute_weighted_score


class StartRequest(BaseModel):
    max_turns: int = 8


class MessageRequest(BaseModel):
    session_id: str
    message: str = ""
    action: Optional[str] = None


class CloseRequest(BaseModel):
    session_id: str


@app.post("/session/start")
def start_session(req: StartRequest):
    now = time.monotonic()
    purge_expired_sessions(now)
    sid = str(uuid.uuid4())
    max_turns = max(5, min(8, req.max_turns))
    q0 = QUESTIONS[0]
    SESSIONS[sid] = {
        "max_turns": max_turns,
        "q_idx": 0,
        "last_at": time.monotonic(),
        "turns": [],
        "used_reactions": [],
    }
    return {
        "session_id": sid,
        "turn": 1,
        "max_turns": max_turns,
        "meta_text": format_meta(1, max_turns, q0["max_words"]),
        "question": q0["text"],
        "max_words": q0["max_words"],
        **UI_TEXTS,
    }


@app.post("/session/message")
def handle_message(req: MessageRequest):
    now = time.monotonic()
    purge_expired_sessions(now)
    s = SESSIONS.get(req.session_id)
    if not s:
        return {"error": "Session introuvable ou déjà fermée : relance le chatbot pour rouvrir une enquête."}

    if req.action == "quit":
        res = compute_verdict(s["turns"], quit_early=True)
        SESSIONS.pop(req.session_id, None)
        return {
            "finished": True,
            "reason": "quit",
            "meta_text": "Session terminée",
            "status_text": "Interrogatoire coupé court.",
            "result": res,
        }

    turn_num = len(s["turns"]) + 1
    elapsed = max(0.0, now - s["last_at"])
    q = QUESTIONS[s["q_idx"] % len(QUESTIONS)]
    is_trap = bool(q.get("is_trap"))
    constraints = evaluate_constraints(
        req.message,
        elapsed,
        q["max_words"],
        is_trap=is_trap,
    )
    score = score_turn(constraints, is_trap=is_trap)
    reaction = build_reaction(
        req.message,
        constraints,
        turn_num,
        s["used_reactions"],
        is_trap=is_trap,
    )

    s["turns"].append({
        "constraints": constraints,
        "score": score,
        "is_trap": is_trap,
    })

    if len(s["turns"]) >= s["max_turns"]:
        res = compute_verdict(s["turns"], quit_early=False)
        SESSIONS.pop(req.session_id, None)
        return {
            "finished": True,
            "reason": "max_turns_reached",
            "meta_text": "Session terminée",
            "reaction": reaction,
            "status_text": "Interrogatoire bouclé.",
            "last_constraints": constraints,
            "result": res,
        }

    s["q_idx"] += 1
    nxt = QUESTIONS[s["q_idx"] % len(QUESTIONS)]
    next_turn = len(s["turns"]) + 1
    payload = {
        "finished": False,
        "turn": next_turn,
        "max_turns": s["max_turns"],
        "meta_text": format_meta(next_turn, s["max_turns"], nxt["max_words"]),
        "reaction": reaction,
        "last_constraints": constraints,
        "question": nxt["text"],
        "max_words": nxt["max_words"],
    }
    s["last_at"] = time.monotonic()
    return payload


@app.post("/session/close")
def close_session(req: CloseRequest):
    now = time.monotonic()
    purge_expired_sessions(now)
    s = SESSIONS.pop(req.session_id, None)
    return {"closed": True, "result": compute_verdict(s["turns"], quit_early=True) if s else None}