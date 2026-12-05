# Halifax picture/sound timeline. DUR is the measured voice.wav duration; every
# beat is anchored to words.json (sentence-by-sentence estimated timings).
# Sentence starts (words.json, 20 sentences, 68.365 s):
#   hook 0.000, setting 3.402, Mont-Blanc 6.218, no flag 10.287, meet 12.009,
#   both tried 15.918, scrape 17.160, crash/benzol 19.336, crew rows 22.871,
#   drift/pier 24.407, explosion 28.289, luckily 33.878, unluckily 39.627,
#   chain 43.429, chain-2 45.551, benzol heats 46.820, dominoes 51.636,
#   consequence 55.945, Boston 61.640, tree 63.443.
import json
import os
import wave

FPS = 30
_HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(_HERE)
VOICE = os.path.join(ROOT, "voice", "voice.wav")


def _voice_dur():
    with wave.open(VOICE, "rb") as w:
        return w.getnframes() / w.getframerate()


DUR = _voice_dur()                       # 68.365 s (measured)
TOTAL = int(round(DUR * FPS))
fr = lambda f: f / FPS

WORDS = json.load(open(os.path.join(ROOT, "voice", "words.json"), encoding="utf-8"))


def word_start(word, occurrence=0):
    """start time of the n-th occurrence of a word in words.json"""
    hits = [w for w in WORDS if w["word"] == word]
    return float(hits[occurrence]["start"])


def word_end(word, occurrence=0):
    hits = [w for w in WORDS if w["word"] == word]
    return float(hits[occurrence]["end"])


# ---- anchors from the narration (words.json) ----
HOOK_END = word_start("Halifax,")            # 3.402  hook -> setting
SETTING_END = word_start("At")               # 12.009 action (the two ships meet)
MEET = word_start("At")                      # 12.009  Mont-Blanc meets Imo
SCRAPE = word_start("scraped")               # 17.447  they scrape together
SCRAPE_SENT = 17.16                          # sentence start: "They scraped together..."
FIRE = 19.336                                # sentence start: benzol barrels break, sparks light them
ROW = word_start("crew")                     # 22.871  crew rows away (sentence start)
DRIFT = word_start("burning")                # 24.407  burning ship drifts to the pier
EXPLODE = 28.289                             # sentence start: "Twenty minutes later..." / SNAP
BLAST = word_start("exploded")               # 30.822  "...the Mont-Blanc exploded"
LUCKY = word_start("Luckily,")               # 33.878  deadpan: crew warned, dispatcher stayed
TELEGRAPH = word_start("telegraph,")         # 37.824  dispatcher at his telegraph
UNLUCKY = word_start("Unluckily,")           # 39.627
CHAIN = 43.429                                # sentence start: "The cargo was not one explosion"
DOMINOES = word_start("dominoes")            # 52.711  dominoes analogy ("It is like a row of dominoes")
AFTER = word_start("After")                  # 55.945  consequence (red flag)
RED = word_start("red")                      # 58.385  "...fly a red flag"
BOSTON = word_start("Boston")                # 61.640  callback: Boston sent help
TREE = word_start("Every")                   # 63.443  Christmas tree thank-you
END = DUR

# Aliases kept so the shared mix/music code (same section names as Vasa) works:
# GUST2 = the fire taking hold, WATER = the snap (explosion), MASTS = the
# warm return after the dropout, PROBLEM = explanation, SLEPT = callback.
BREEZE = 12.009
LEAN1 = SCRAPE_SENT
GUST2 = FIRE
WATER = EXPLODE
SANK = BLAST
MASTS = LUCKY
PROBLEM = CHAIN
BOOKS = DOMINOES
TENDEG = 46.82
SLEPT = BOSTON
RAISED = BOSTON
TODAY = TREE

# music dropout: silent from the explosion through the deadpan setup,
# returning at "Luckily"
DROPOUT_START = WATER
RETURN = MASTS
TSUNAMI = 32.5       # blast wave / tsunami presses into the city, just after the blast
DEBRIS = 34.5        # debris and water settling as the deadpan begins

# music sections (name, start, end) — also the mix level-automation sections
SECTIONS = [
    ("hook", 0.0, HOOK_END),
    ("setting", HOOK_END, SETTING_END),
    ("action", SETTING_END, GUST2),
    ("tension", GUST2, WATER),
    ("dropout", WATER, MASTS),
    ("masts", MASTS, PROBLEM),
    ("books", PROBLEM, AFTER),
    ("consequence", AFTER, SLEPT),
    ("museum", SLEPT, DUR),
]


def words(path):
    return json.load(open(path, encoding="utf-8"))
