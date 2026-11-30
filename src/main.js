// SPDX-License-Identifier: MIT
// STAMP STAMP STAMP — VFX Render Buffer & Modular DSP Edition

const { Plugin, Modal, FuzzySuggestModal, PluginSettingTab, Setting, Notice, normalizePath, requestUrl } = require("obsidian");
const FILE_SYSTEM = require("fs");
const PATH_MODULE = require("path");
const { getDocumentProxy } = require("unpdf");

const apikeys = ["DEMO_KEY"];

const SETTINGS = {
	TICKETS_DIRECTORY: "STAMP/Tickets",
	TICKET_SELECTION_MODE: "RANDOM",
	RECEIPTS_DIRECTORY: "STAMP/Receipts",
	IMAGES_DIRECTORY: "STAMP/Wallpapers",
	NASA_ENABLED: false,
	NASA_DIRECTORY: "STAMP/NASA",
	NASA_API_KEY: "DEMO_KEY",

	BOOKS_DIRECTORY: "",
	USE_BOOKS_QUOTES: false,
	USE_VAULT_QUOTES: true,
	VAULT_QUOTES_DIRECTORY: "/",
	USE_RANDOM_FACT_API: true,

	TICKET_TEMPLATE_PATH: "",
	RECEIPT_TEMPLATE_PATH: "",
	TEMPLATE_BODY_TOKEN: "+++STAMPSTAMPSTAMP+++",
	CHECKLIST_FENCE_TOKEN: "---STAMPSTAMPSTAMP---",

	OUTBOUND_TICKETS_PROPERTY_NAME: "OUTBOUND",
	OUTBOUND_RECEIPTS_PROPERTY_NAME: "OUTBOUND",
	RECIEPT_LINK_PROPERTY: ["GENERAL"],
	TICKET_LINK_PROPERTY: ["GENERAL"],

	ENABLE_RECEIPT_TO_TICKET_BODY_BACKLINK: true,
	ENABLE_TICKET_TO_RECEIPT_BODY_BACKLINK: true,
	RECEIPT_TO_TICKET_FRONTMATTER_PROPERTY: "TICKET",
	TICKET_TO_RECEIPT_FRONTMATTER_PROPERTY: "RECEIPT",

	STAMPED_COMPLETION_PROPERTY_NAME: "STATUS",
	STAMPED_PROPERTY_VALUE: "STAMPED",
	DATETIME_FORMAT: "YYYY-MM-DD_HH-mm-ss",

	VISUAL_INTENSITY: "MIXED", // "CALM" | "MIXED" | "HYPER_VIVID"
	RECEIPT_MEDIA_FORMAT: "SINGLE_VIDEO",
	SMASH_TARGET_COUNT: 4,
	HOLD_DURATION_MILLISECONDS: 1600,
	SOUND_LOUDNESS: 0.35,
	ANIMATION_SPEED_MULTIPLIER: 1.0,
	PRINTER_LINE_DELAY_MINIMUM_MILLISECONDS: 150,
	PRINTER_LINE_DELAY_MAXIMUM_MILLISECONDS: 300,

	SPOTIFY_PLAYLIST_URI: "",
	SPICETIFY_BRIDGE_PORT: 48912,
	SPOTIFY_NOTICE_ENABLED: true,
	DEBUG_MODE: false
};

const SEEDS = {
	STAMP_ART_COMPONENTS: {
		BARCODE_GLYPHS: ["█", "▉", "▊", "▋", "▌", "▍", "▎", "▏", "▓", "▒", "░", "▄", "▀", "■", "▪", "▫", "▬", "┃", "║", "╬", "┼", "|", "¦", "╏", "╎"],
		STAMP_SHAPES: ["CIRCLE_SINGLE", "CIRCLE_DOUBLE", "SQUARE_FRAME", "RECTANGLE_SEAL", "TRIANGLE_SIGIL", "PENTAGRAM_CIRCLE", "STAR_HEXAGON", "COLLECTIBLE_COMBO"],
		RARITY_TIERS: [
			"STANDARD ISSUE", "CARBON DUPLICATE", "THERMAL RECEIPT", "DRAFT APPROVED", "CLERK VERIFIED",
			"CHROME EDITION", "BRASS FOLIO", "GOLD THERMAL", "PLATINUM SEAL", "HOLOGRAPHIC SEAL",
			"MYTHIC ARCHIVE", "THE TRUTH IS OUT THERE", "SUPER GREEN", "MULTIPASS SUPREME",
			"ENLIGHTENED DRAG", "CAMP SENSIBILITY", "CATEGORY IS REALNESS", "TENs ACROSS THE BOARD",
			"BE THE CHANGE", "HAIL SATAN", "WUBBA LUBBA STAMPED", "DON'T HAVE A COW",
			"AVATAR STATE MASTERED", "WHITE LOTUS GRANDMASTER", "SHWIFTY SINGULARITY",
			"CAUSAL DYNAMICAL TRIANGULATION", "ADAPTIVE PHASE FIELD", "FLIP PARTICLE CONVERGED",
			"SHANNON CHANNEL OPTIMAL", "PERMUTATION CITY TRANSCENDENCE", "ANATHEM MILLENARIAN CLOCK",
			"GÖDELIAN INCOMPLETENESS", "ETERNAL GOLDEN BRAID", "CYBERNETIC HOMEOSTASIS",
			"HYPEROBJECT EMISSION", "SYSTEMANTICS EXCEPTION", "LEVERAGE POINT TWELVE",
			"SUBLIME OBJECT OF IDEOLOGY", "CONQUEST OF BREAD", "THE EGO AND ITS OWN",
			"AMERICAN PROMETHEUS", "SPACETIME INTERVAL ZERO", "VISUAL COMPLEX RESIDUE",
			"EXCITON LAYER COHERENCE", "FASTER THAN LIGHT SPECULATION", "CONSILIENCE UNIFIED",
			"TRICKSTER CROSSROADS", "MYTH OF SISYPHUS HAPPY", "KUNDALINI RISEN",
			"TAT TVAM ASI", "WU WEI HARMONY", "AMOR FATI SEAL", "AUFHEBUNG COMPLETE",
			"ALEA IACTA EST", "C'EST MAGNIFIQUE", "ROZA MIRA ENROF GLOW",
			"ТРАНСЦЕНДЕНЦИЯ БЫТИЯ", "ХЛЕБ И ВОЛЯ", "大功告成至尊", "道法自然印",
			"一期一会極上", "AT THE MOUNTAINS OF MADNESS", "CTHULHU AWAKENED", "COSMIC FOOL OMEGA"
		],
		ELEMENTAL_STEMS: ["EARTH", "WATER", "WIND", "FIRE", "METAL", "WOOD", "ELECTRICITY", "COSMIC"],
		ART_STYLES: [
			"FIRE_RAYTRACE_GLASS", "FIRE_SUN", "FIRE_SMOKE", "FIRE_MOIRE",
			"AIR_GRAVITY", "AIR_CLOUDS_GUSTS",
			"METAL_TR4NS", "METAL_DATAMOSH", "METAL_NAZCA", "METAL_RIPPLE", "METAL_EM",
			"EARTH_TERRAIN", "EARTH_SAND", "EARTH_LTREE", "EARTH_PHYLLOTAXIS", "EARTH_LIITH3D",
			"WATER_WATERFALL", "WATER_LIFE", "WATER_LINEFIELDS", "WATER_FLUID",
			"HALFTONE_MATRIX",
			"TREEMAP_MICROPATTERNS", "BAUHAUS_PILLS", "OPART_CHECKER_WARP", "MOIRE_ORBITALS",
			"WARPED_MANTRA_TYPE", "SPIRO_MESH", "BOKEH_CONSTELLATION", "PIXEL_DRIP_CURTAIN",
			"ASCII_SYMMETRY_TOTEM", "COSMIC_PLANETARY_FIELD"
		],
		CALM_ART_STYLES: [
			"CALM_SOLID_PAPER", "CALM_PASTEL_WASH", "CALM_BALATRO_SWIRL", "CALM_GEOMETRIC_MINIMAL"
		],
		CALM_STAMP_SHAPES: [
			"GOLD_STAR_STICKER", "SMILEY_RUBBER_STAMP", "CHECKMARK_SEAL", "SIMPLE_RIBBON_BADGE", "CLEAN_OFFICE_STAMP"
		],
		CALM_STAMP_PHRASES: [
			"GOLD STAR!", "GREAT JOB!", "SUPER!", "WELL DONE!", "NICE WORK!",
			"AWESOME!", "WAY TO GO!", "ALL DONE!", "APPROVED!", "HIGH FIVE!",
			"NEAT!", "GOOD JOB!", "STAR WORK!", "COMPLETED!", "BRAVO!"
		]
	},
	STAMP_PHRASE_LIST: {
		OPENERS: [
			// Punchy, Sweary & High-Energy
			"FUCKING DONE!", "OBLITERATED", "NUKED", "CRUSHED IT", "DEMOLISHED", "SHIT'S SEALED", "ANNIHILATED",
			"EXECUTED", "LOCKED IN", "EXTERMINATED", "SLAMMED SHUT", "VAPORIZED", "BODIED", "SMASHED",
			"DECIMATED", "SHREDDED", "TORCHED", "STAMPED HARD", "DEADED", "WRECKED", "TOTALED", "BURIED",
			"ABSOLUTELY COOKED", "NO CRUMBS LEFT", "CLEANLY DISPATCHED", "PURGED", "ERADICATED", "OVERRIDDEN",
			"SEALED TIGHT", "CARVED IN STONE", "HARD LOCKED", "MISSION KILLED", "FLATLINED", "TERMINATED",
			"ZEROED OUT", "CANCELED OUT", "PISTOL WHIPPED", "DROP KICKED", "SUPLEXED", "OVERCLOCKED",
			"MAXED OUT", "FULL SEND", "RAW DOGGED", "SPEEDRUN COMPLETE", "ONE-SHOTTED", "CRIT HIT",
			"SUPER EFFECTIVE", "FATALITY", "FINISH HIM", "BOOM BABY", "YEETED CLEAN", "GG EZ",
			"CHECKMATE", "UNBLOCKED", "CLEARED OUT", "CHECKED OFF", "DUNKED ON", "COOKED TO PERFECTION",

			// Drag, Camp, Sontag & Butler
			"GAG IS SERVED", "LEGS FOR DAYS", "SHANTAY YOU STAY", "SISSY THAT TASK", "WERK!", "SLAYED",
			"SNATCHED BALD", "READ FOR FILTH", "SERVED HOT", "CAMP REALNESS", "OPULENCE!", "DRAG EXCELLENCE",
			"GENDER TROUBLED", "NORM SUBVERTED", "PERFORMATIVITY PEAKED", "PURE ARTIFICE", "THEATRICALIZED",
			"EXAGGERATED", "DIVINE EXCESS", "HIGH CAMP", "GLITTER BOMBED", "VOGUE DOWN", "DEATH DROPPED",
			"FACE CRACKED", "CROWN SNATCHED", "LIPSYNC SURVIVED", "CHARISMA UNIQUENESS", "NERVE AND TALENT",
			"CONDONE YOURSELF", "UNAPOLOGETICALLY FAB", "EXTRAVAGANZA", "BALLROOM ROYALTY", "TENS ACROSS",
			"MOTHER HAS ARRIVED", "THE LIBRARY CLOSED", "SHADE THROWN", "GAGGED", "SICKENING!",
			"ELEGANZA", "QUEERED CLEAN", "BINARY BROKEN", "CITATION SUBVERTED", "DRAG ASCENDANT",
			"FEATHERED AND STONED", "STILETTO STAMPED", "SEQUIN SEALED", "SPOTLIGHT CLAIMED",

			// Physics, Math, Fluid Dynamics & Info Theory
			"PHASE LOCKED", "FLIP CONVERGED", "VORTICITY SOLVED", "ENTROPY REDUCED", "CHANNEL MAXED",
			"SIGNAL DECODED", "PARITY VERIFIED", "BITSTREAM SEALED", "TURBULENCE TAMED", "LAMINAR ACHIEVED",
			"PARTICLES MERGED", "PARTICLES SPLIT", "WAVEFUNCTION COLLAPSED", "GEODESIC TERMINATED",
			"CONFORMAL MAPPED", "RESIDUE COMPUTED", "CAUCHY INTEGRATED", "BRANCH CUT SEALED",
			"EXCITON BOUND", "LATTICE RELAXED", "SPIN ALIGNED", "SYMMETRY BROKEN", "GAUGE FIXED",
			"LORENTZ BOOSTED", "INVARIANT PROVED", "CAUSAL TRIANGULATED", "METRIC SOLVED", "CURVATURE FLAT",
			"LIGHT CONE SEALED", "EIGENSTATE FOUND", "HAMILTONIAN MINIMIZED", "LAGRANGIAN EXTREMIZED",
			"ENTANGLED CLEANLY", "QUANTUM JUMPED", "DECOHERENCE ENDED", "PLANCK SCALED", "FEYNMAN SUMMED",
			"RENORMALIZED", "GROUP GENERATED", "ABELIAN COMMUTED", "TOPOLOGY PRESERVED", "MANIFOLD SMOOTHED",
			"SPEED OF LIGHT BENT", "TACHYON CAUGHT", "THERMALIZED", "ADIABATIC SEAL", "ISENTROPIC",
			"SHANNON BOUND HIT", "NOISE FLOOR CLEARED", "REDUNDANCY STRIPPED", "GRAMMAR PARSED",

			// Complexity, Systems, Psych & Care Tasks
			"SYSTEM STABILIZED", "LEVERAGE PULLED", "FEEDBACK CLOSED", "PARADIGM SHIFTED", "EMERGENCE ACHIEVED",
			"COMPLEXITY TAMED", "HOMEOSTASIS MET", "GALL'S LAW BEAT", "FAILURE BYPASSED", "BUFFER FILLED",
			"DELAY COMPENSATED", "OSCILLATION DAMPED", "ATTRACTOR REACHED", "BIFURCATION CROSSED",
			"CARE TASK DONE", "MORALLY NEUTRALIZED", "DROWN PROOFED", "SURFACE CLEARED", "GOOD ENOUGH!",
			"SCRIPT REWRITTEN", "GAME ENDED", "ADULT EGO ACTIVE", "PARENT SILENCED", "CHILD NURTURED",
			"FREEDOM CLAIMED", "ESCAPE REVERSED", "ANXIETY DISSOLVED", "HABIT STACKED", "ONE PERCENT BETTER",
			"CUE EXECUTED", "CRAVING SATISFIED", "REWARD CLAIMED", "FRICTION REMOVED", "SELF REGULATED",
			"LOOP INTERRUPTED", "CHAOS ORDERED", "ENTROPY PUSHED BACK", "AUTOPOIESIS LIVE",

			// Philosophy, Jung, Hegel, Nietzsche, Eastern & Stoic
			"AUFHEBUNG DONE", "SYNTHESIS REACHED", "THESIS NEGATED", "SPIRIT ACTUALIZED", "AMOR FATI!",
			"RECURRENCE WILLED", "SHADOW INTEGRATED", "ANIMA MET", "ARCHETYPE ACTIVATED", "INDIVIDUATED",
			"EIDOS GRASPED", "CAVE EXITED", "APORIA RESOLVED", "DIALECTIC CLOSED", "SOCRATICALLY PROVED",
			"METAPHYSICS NATURALIZED", "ONTIC SHIFTED", "STRUCTURAL REALISM", "HYPEROBJECT TAGGED",
			"DURATION FELT", "ELAN VITAL!", "MIND EMBODIED", "GHOST EXORCISED", "ATMAN REALIZED",
			"DHARMA FULFILLED", "KARMA BALANCED", "SAMSARA PAUSED", "NON-ATTACHED", "SORROW ENDED",
			"THOUSAND SUNS LIT", "STOIC EQUANIMITY", "PROHAIRESIS FIRM", "OBSTACLE IS WAY",
			"TRICKSTER LAUGHED", "BOUNDARY CROSSED", "MYTH ENACTED", "CONSILIENCE BUILT", "KNOWLEDGE UNIFIED",
			"ABSURD EMBRACED", "SISYPHUS SMILES", "REVOLT CONFIRMED", "MEANING FORGED", "WILL TO POWER",
			"DIONYSIAN YES!", "APOLLONIAN FORM", "GAY SCIENCE!", "MEMENTO MORI", "CARPE DIEM",

			// Esoterica, Tarot, Qabalah, Astrology & LaVey
			"STARS ALIGNED", "CONJUNCTION HIT", "TRINE PERFECTED", "ASCENDANT RISEN", "MIDHEAVEN PEAKED",
			"THE FOOL LEAPT", "MAGICIAN WILLED", "HIGH PRIESTESS KNEW", "TOWER STRUCK", "STAR POURED",
			"SUN SHONE", "WORLD COMPLETED", "ARCANA DRAWN", "MAJOR SEALED", "PENTACLE INSCRIBED",
			"SEPHIROTH CLIMBED", "KETHER CROWNED", "TIPHARETH GLOWED", "MALKUTH GROUNDED", "LIGHTNING FLASHED",
			"GEMATRIA BALANCED", "NUMBER HARMONIZED", "PALM LINES READ", "FATE LINE CUT", "MOUNT ELEVATED",
			"SIGIL CHARGED", "RITUAL CLOSED", "LESSER BANISHED", "AS ABOVE SO BELOW", "SOLVE ET COAGULA",
			"INDULGED FLESH", "VITAL EXISTENCE", "SATANIC ACCORD", "INFERNAL MANDATE", "CARNAL WIN",
			"NOCTURNAL BLESSING", "HOROSCOPE FULFILLED", "EPHEMERIS MATCHED", "ECLIPSE SURVIVED",

			// Political Theory, Anarchy, Marxism, Power & Strategic
			"EXPROPRIATED!", "BREAD WON", "MUTUAL AID GIVEN", "STATE BYPASSED", "HIERARCHY SMASHED",
			"AUTONOMY ASSERTED", "EGO RECLAIMED", "SPOOK BANISHED", "PROPERTY IS MINE", "UNION OF EGOISTS",
			"VALUE REALIZED", "SURPLUS CLAIMED", "ALIENATION BROKEN", "COMMODITY FETISH OFF",
			"IDEOLOGY PUNCTURED", "LACUNA FILLED", "REAL ENCOUNTERED", "SPECTACLE BURNED", "HEGEMONY SHIFTED",
			"POWER LAW OBEYED", "LAW FORTY-EIGHT", "PRINCE ADVISED", "FORTUNA CONQUERED", "VIRTU PROVED",
			"CONSENT ENGINEERED", "PROPAGANDA FLIPPED", "RADICAL RULE KEPT", "NON-VIOLENT WIN",
			"SPIRAL ASCENDED", "TURQUOISE LEAP", "AUDACITY OF HOPE", "DREAM REALIZED", "COMMONS ENCLOSED NO MORE",
			"COMMUNE FED", "DIRECT ACTION", "SOLIDARITY FOREVER", "ANARCHY WORKS", "NO GODS NO MASTERS",

			// Sci-Fi: Egan, Stephenson, Le Guin, Lovecraft & Andreyev
			"ANATHEM RUNG", "MATHIC SEALED", "CONCENT CLOSED", "THEORS ALIGNED", "INCONCEIVABLE!",
			"DUST EMULATED", "COPY SPAWNED", "AUTOVERSE SEEDED", "DIASPORA LAUNCHED", "POLIS UPLOADED",
			"KOZUCH JUMPED", "TRUTH MINED", "ANARRES FREED", "WALL TORN DOWN", "AMBASSADOR SENT",
			"TEMPORAL WEFT", "CRAFT STEERED", "SYLVAN ROAR", "ELDRITCH APPROVED", "NON-EUCLIDEAN!",
			"RLYEH RISEN", "MADNESS SURVIVED", "SHOGGOTH TAMED", "STARS ARE RIGHT", "NECRONOMICON FILED",
			"ENROF ILLUMINATED", "SHADANAKAR OPENED", "ZVENTISVENTANA!", "TRANSFIGURATION!", "METACULTURE LIT",

			// Pop Culture: Rick & Morty, Simpsons, Avatar, Twin Peaks, Fifth Element, X-Files, Eva, Disco
			"SUPER GREEN!", "CORBIN DALLAS!", "MULTIPASS!", "BADA BIG BOOM", "CORRECTUS!",
			"WUBBA LUBBA DUB", "GET SCHWIFTY", "SHOW ME WHAT YOU GOT", "PICKLE RICKED!", "PORTAL OPENED",
			"AND AWAY WE GO", "BURP—DONE!", "PLUMBUS RUBBED", "MEESEEKS POOFED!", "EXISTENCE IS PAIN—DONE",
			"EXCELLENT...", "WOO-HOO!", "AY CARAMBA!", "COWABUNGA!", "D'OH—FIXED!",
			"CROMULENT!", "EMBIGGENED!", "EVERYTHING'S COMING UP", "STEALING HAMMED", "DENTAL PLAN SECURED",
			"FLAMEO HOTMAN!", "MY CABBAGES SAVED", "TEA BREWED", "JASMINE DRAGON APPROVED", "CHAKRA UNLOCKED",
			"LIGHTNING REDIRECTED", "BLOOD BENT", "EARTHBENDED", "SOZIN COMET HIT", "HONOR RESTORED!",
			"FIRE LORD DOWN", "YIP YIP!", "SECRET TUNNEL!", "CACTUS JUICE HIT", "QUENCHIEST!",
			"DAMN FINE COFFEE", "OWLS NOT WHAT SEEM", "BLACK LODGE EXITED", "LAURA AVENGED", "TIBETAN METHOD",
			"GET IN THE ROBOT", "THIRD IMPACT AVERTED", "AT FIELD BREACHED", "CONGRATULATIONS!", "SHINJI APPROVED",
			"I WANT TO BELIEVE", "MULDER VINDICATED", "SCULLY CONVINCED", "SYNDICATE DODGED", "X-FILE CLOSED",
			"HARDCORE TO THE MEGA", "INLAND EMPIRE PASSED", "VOLITION CHECK WON", "SHIVERS FELT",
			"SPOON BENT", "RED PILL SWALLOWED", "KUNG FU KNOWN", "SPICE MUST FLOW", "FEAR IS MIND KILLER",

			// Multilingual & Global (Russian, French, German, Chinese, Japanese, Spanish, Latin, Greek, Sanskrit)
			"ДЕЛО СДЕЛАНО!", "ВСЕ ПУТЁМ!", "НИШТЯК!", "ПОБЕДА!", "ЕБАТЬ СДЕЛАНО!",
			"КРАСОТА!", "ГОТОВО НАХУЙ!", "АБСОЛЮТНО!", "ЖЕЛЕЗОБЕТОННО!", "ТОЧНО В ЦЕЛЬ!",
			"ВОЛЯ ТОРЖЕСТВУЕТ!", "СВЕРХЧЕЛОВЕК!", "ХЛЕБ ВЗЯТ!", "РОЗА СИЯЕТ!", "ВЕЧНЫЙ ВОЗВРАТ!",
			"ЗЕМЛЯ И ВОЛЯ!", "БЕЗ ПИЗДЕЖА!", "КАПИТАЛ СНЯТ!", "ДА ЗДРАВСТВУЕТ!", "ЧЁТКО!",
			"C'EST FAIT!", "MAGNIFIQUE!", "VOILÀ!", "CHAPEAU!", "TOUT EST BIEN",
			"SANS PITIÉ", "BRAVO!", "PARFAIT!", "L'ABSURDE VAINCU", "SAVOIR-FAIRE!",
			"ALLES KLAR!", "ERLEDIGT!", "AUSGEZEICHNET!", "WUNDERBAR!", "FERTIG!",
			"AUFGEHOBEN!", "ÜBERWUNDEN!", "GANZ GENAU!", "KEIN PROBLEM!", "JAWOHL!",
			"大功告成！", "无为而治", "道法自然", "气贯长虹", "阴阳调和",
			"天人合一", "水到渠成", "破茧成蝶", "一举成功", "太棒了！",
			"完全勝利！", "一期一会", "諸行無常", "元気満々！", "お見事！",
			"HECHO ESTÁ!", "SIN PIEDAD!", "¡LISTO!", "¡ÉXITO TOTAL!", "VIVA LA VIDA!",
			"ALEA IACTA EST", "VENI VIDI VICI", "CONSUMMATUM EST", "FIAT LUX!", "Q.E.D.!",
			"EUREKA!", "GNOSIS HIT", "KAIZEN!", "NAMASTE", "OM SHANTI", "HARI OM!"
		],

		SUBJECTS: [
			// Core & Everyday Checklist Targets
			"CONTRACT", "CHORE", "BOUNTY", "ANOMALY", "ARTIFACT", "MISSION", "RITUAL", "TARGET", "SPECIMEN", "OBJECTIVE",
			"TASK UNIT", "PROTOCOL", "DIRECTIVE", "MANDATE", "ERRAND", "WORKLOAD", "TICKET", "DOSSIER", "FILE", "RECORD",
			"CARE TASK", "DISH MOUNTAIN", "LAUNDRY PILE", "INBOX ZERO", "MICRO-HABIT", "STREAK", "CHECKPOINT", "MILESTONE",
			"OBLIGATION", "PROMISE", "COMMITMENT", "DEED", "ACT", "LABOR", "EFFORT", "STRUGGLE", "SIDEQUEST", "MAIN QUEST",

			// Physics, Fluids, Relativity & Quantum
			"PHASE FIELD", "PARTICLE SPLIT", "PARTICLE MERGE", "FLIP SOLVER", "VORTEX RING", "FLUID PARCEL",
			"BOUNDARY LAYER", "SHOCKWAVE", "EXCITON PAIR", "LAYERED METAL", "QUANTUM FOAM", "CAUSAL SIMPLEX",
			"TRIANGULATION", "SPACETIME CONE", "WORLDLINE", "GEODESIC", "PROPER TIME", "METRIC TENSOR",
			"BLACK HOLE", "EVENT HORIZON", "WAVEFUNCTION", "EIGENVECTOR", "PATH INTEGRAL", "FEYNMAN GRAPH",
			"LIE ALGEBRA", "SYMMETRY GROUP", "GAUGE BOSON", "QUARK FLAVOR", "PHOTON PACKET", "DARK ENERGY",
			"TACHYON FIELD", "COMPLEX PLANE", "RIEMANN SHEET", "BRANCH POINT", "LAURENT SERIES", "VECTOR FIELD",
			"PHASE PORTRAIT", "ATTRACTOR", "ENTROPY GRADIENT", "BOLTZMANN BRAIN", "STRING MODE", "SPIN NETWORK",

			// Info Theory, Complexity & Cognitive Science
			"STRANGE LOOP", "CELLULAR AUTOMATON", "CHANNEL NOISE", "MARKOV CHAIN", "HUFFMAN TREE", "ENTROPY BIT",
			"SIGNAL PACKET", "SPATIAL GRAMMAR", "SYNTAX TREE", "CONLANG CLAUSE", "TEST SENTENCE", "PHONEME GRID",
			"FEEDBACK LOOP", "LEVERAGE POINT", "STOCK AND FLOW", "SYSTEM DELAY", "PARADIGM", "SCIENTIFIC REVOLUTION",
			"NORMAL SCIENCE", "COMPLEX ADAPTIVE SYSTEM", "EMERGENT PATTERN", "FRACTAL DIMENSION", "GENETIC ALGORITHM",
			"AUTOPOIESIS", "COGNITIVE BIAS", "EGO STATE", "TRANSACTION", "LIFE SCRIPT", "GAME PLAYED",
			"DEFENSE MECHANISM", "ESCAPE VECTOR", "SYSTEMANTICS BUG", "GALL'S PROTOTYPE", "CONSILIENCE BRIDGE",
			"CONCEPT OF MIND", "CATEGORY MISTAKE", "FREE WILL ACT", "INTERNAL DURATION", "EXECUTIVE DYSFUNCTION",

			// Drag, Camp, Identity & Art
			"CAMP PERFORMANCE", "SUBVERSIVE CITATION", "GENDER MATRIX", "DRAG PERSONA", "BALLROOM WALK",
			"RUNWAY LOOK", "LIPSYNC BATTLE", "STILETTO HEEL", "SEQUIN GOWN", "CONTOUR LINE",
			"RHINESTONE", "VELVET CURTAIN", "QUEER ARCHIVE", "GLITTER STORM", "THEATRICAL POSE",
			"PARODY ACT", "BAD TASTE GEM", "FLAMBOYANCE", "EXTRAVAGANZA", "DIVA MOMENT",
			"DISCO BALL", "NEON HALO", "SPOTLIGHT", "APPLAUSE METER", "CROWN JEWEL",

			// Philosophy, Jung & Metaphysics
			"HYPEROBJECT", "DIALECTIC TENSION", "COLLECTIVE UNCONSCIOUS", "SHADOW SELF", "ARCHETYPE",
			"MANDALA", "SYNCHRONICITY", "PHENOMENON", "NOUMENON", "WORLD SPIRIT",
			"MASTER SLAVE", "ETERNAL RECURRENCE", "UBERMENSCH", "WILL TO POWER", "GAY SCIENCE",
			"PLATONIC FORM", "SOCRATIC ELENCHUS", "DIVIDED LINE", "TRICKSTER MYTH", "CROSSROADS OFFERING",
			"SACRED GIFT", "ONTOLOGY", "STRUCTURAL REALISM", "NATURALIZED METAPHYSIC", "BHAGAVAD SONG",
			"KARMA YOGA", "ATMAN SPARK", "STOIC CITADEL", "INNER DICHOTOMY", "IMPRESSION",
			"SISYPHEAN BOULDER", "ABSURD HERO", "MONOMYTH", "HERO'S JOURNEY", "BELLY OF WHALE",
			"CALL TO ADVENTURE", "ELIXIR", "THRESHOLD GUARDIAN", "MENTOR SHADOW",

			// Esoterica, Tarot, Qabalah & Satanism
			"MAJOR ARCANA", "TAROT SPREAD", "FOOL'S STEP", "MAGICIAN'S WAND", "WHEEL OF FORTUNE",
			"HANGED MAN", "TOWER MOMENT", "MOON CARD", "SUN CARD", "TREE OF LIFE",
			"SEPHIRAH", "MIDDLE PILLAR", "DAATH ABYSS", "GEMATRIA SUM", "KABALA CIPHER",
			"NATAL CHART", "HOROSCOPE", "PLANETARY TRANSIT", "ASPECT ORB", "ZODIAC HOUSE",
			"HEART LINE", "HEAD LINE", "FATE LINE", "PALM MOUNT", "SIGIL MATRIX",
			"RITUAL CIRCLE", "BLACK FLAME", "INFERNAL NAME", "EARTHLY DESIRE", "ASTRAL PROJECTION",
			"NUMEROLOGY ROOT", "SACRED NUMBER", "TALISMAN", "DIVINATION", "ORACLE",

			// Politics, Anarchy, Marxism & Power
			"MUTUAL AID PROTOCOL", "BREAD COMMUNE", "ANARCHIST FEDERATION", "EGO'S PROPERTY", "UNION OF EGOISTS",
			"SPOOK OF MORALITY", "IDEOLOGICAL FANTASY", "SUBLIME OBJECT", "SYMPTOM", "MASTER SIGNIFIER",
			"COMMODITY FORM", "USE VALUE", "EXCHANGE VALUE", "SURPLUS LABOR", "CIRCUIT OF CAPITAL",
			"DIALECTICAL MATERIALISM", "PRAXIS", "GENERAL STRIKE", "DIRECT ACTION", "SOLIDARITY",
			"CYBERNETIC GOVERNOR", "STEERSMAN", "PUBLIC OPINION", "CONSENT ENGINE", "STRATAGEM",
			"FORTY-EIGHTH LAW", "COURT INTRIGUE", "REPUTATION", "PRINCE'S FORTUNA", "RADICAL TACTIC",
			"MEME MATRIX", "SPIRAL STAGE", "YELLOW SYNTHESIS", "TURQUOISE FIELD", "POLIS COMMONS",
			"ATOMIC PROMETHEUS", "CHAIN REACTION", "CRITICAL MASS", "LOS ALAMOS TEST", "HOPES RECLAIMED",

			// Sci-Fi & Andreyev
			"ANATHEM MATHIC RULE", "AVOUT", "CALCA", "TEGUMENT", "MILLENARIAN GATE",
			"DISPOSSESSED CONCORD", "ANARRES WALL", "URRAS EMBASSY", "ANSIBLE SIGNAL", "SHEVEK'S THEORY",
			"PERMUTATION MATRIX", "DUST COPY", "GARDEN OF EDEN", "AUTOVERSE CELL", "GLIMMER",
			"DIASPORA POLIS", "KOZUCH WORMHOLE", "FLESHERS", "ORPHANED CITIZEN", "SOLAR FLARE",
			"X-FILE", "MYSTERY", "SHOGGOTH", "ELDRITCH TOME", "CYCLOPEAN RUIN",
			"ANTARCTIC PEAK", "NON-EUCLIDEAN ANGLE", "CTHULHU CALL", "ROZA MIRA", "ENROF LAYER",
			"SHADANAKAR WORLD", "DAIMON", "EGREGRORE", "TRANSFIGURATION SEED", "ROSE PETAL",

			// Pop Culture & Animated Classics
			"PORTAL GUN", "PLUMBUS", "MEESEEKS BOX", "CITADEL", "MICROVERSE BATTERY",
			"SZECHUAN SAUCE", "INTERDIMENSIONAL CABLE", "SCHWIFTY TRACK", "PICKLE SERUM", "CHRONENBERG MESS",
			"MULTIPASS", "ELEMENTAL STONE", "PHLOSTON PARADISE", "MONDO SHOW", "CORBIN'S CAB",
			"BART'S CHALKBOARD", "SPRINGFIELD REACTOR", "DUFF BEER", "KRUSTY BURGER", "MONORAIL",
			"STEAMED HAMS", "GOLDEN CALF", "HOMER'S DONUT", "STONE OF TRIUMPH",
			"CABBAGE CART", "WHITE LOTUS TILE", "JASMINE TEA", "AVATAR CYCLE", "SOZIN'S COMET",
			"LION TURTLE", "BA SING SE", "SPIRIT OASIS", "BENDING FORM", "BLUE SPIRIT MASK",
			"BLACK LODGE", "RED ROOM", "CHERRY PIE", "BLUE ROSE CASE", "OWL CAVE",
			"EVA UNIT-01", "LCL TANK", "MAGI SUPERCOMPUTER", "SPEAR OF LONGINUS", "HEDGEHOG DILEMMA",
			"THOUGHT CABINET", "PALE EDGE", "REVACHOL STREET", "SHIVERS ROLL", "TIE ADVISOR",
			"RED PILL", "SENTINEL", "SANDWORM", "GOM JABBAR", "WATER OF LIFE",

			// Multilingual Subjects (Russian, French, German, Chinese, Japanese, Spanish, Latin, Greek)
			"ДЕЛО", "ЗАДАЧА", "ПОДВИГ", "РИТУАЛ", "ХЛЕБ", "ВОЛЯ", "ИСТИНА", "ТЕНЬ", "ХАОС", "СИСТЕМА",
			"РОЗА МИРА", "ВЕЧНОСТЬ", "СВОБОДА", "КАПИТАЛ", "АНАРХИЯ", "КОСМОС", "СМЫСЛ", "ИСКРА",
			"CONTRAT", "DESTIN", "CHEF-D'ŒUVRE", "FANTÔME", "RÉVOLTE", "LUMIÈRE", "MYSTÈRE",
			"AUFGABE", "GEIST", "SCHATTEN", "WERK", "SYSTEM", "FREIHEIT", "WELTANSCHAUUNG",
			"任务", "契约", "大道", "太极", "五行", "真气", "境界", "因果", "星辰", "光明",
			"課題", "宿命", "魂", "波動", "極意", "絆", "虚無", "宇宙",
			"CONTRATO", "DESTINO", "MILAGRO", "FUEGO", "ALMA", "CAMINO",
			"OPUS", "FATUM", "LOGOS", "CHAOS", "COSMOS", "NOUS", "PRAXIS", "TELOS", "AETHER"
		],

		ENDINGS: [
			// Punchy, Sweary & Finality
			"NO REFUNDS", "GET WRECKED TASK", "AS-IS FOREVER", "GO TOUCH GRASS", "ZERO MERCY GIVEN",
			"STOP EDITING IT", "DOPAMINE SECURED", "DEAD AND BURIED", "NEVER LOOK BACK", "SHIP IT NOW",
			"NO TAKEBACKS", "SIGNED IN BLOOD", "CASE CLOSED", "END OF LINE", "FULL STOP",
			"CHECK THE RECEIPT", "PUT IT IN THE VAULT", "WALK AWAY COOL", "NOT MY PROBLEM NOW", "DONEZO",
			"TAKE THE W", "CROWN YOURSELF", "DROP THE MIC", "EXIT STAGE LEFT", "ROLL CREDITS",
			"NEXT VICTIM PLEASE", "EAT THAT", "CLEAN SWEEP", "NOTHING LEFT TO DO", "BASK IN GLORY",
			"TIME FOR A NAP", "GO DRINK WATER", "STRETCH YOUR BACK", "UNCLENCH YOUR JAW", "BREATHE OUT",

			// Drag, Camp & Butler
			"CATEGORY CLOSED", "WORK THAT RUNWAY", "CONDONE YOURSELF", "SHADE WITHDRAWN", "CROWN SECURED",
			"SLAYED TO PERFECTION", "NO NOTES DARLING", "PURE ELEGANZA", "SUBVERSION COMPLETE", "NORM SHATTERED",
			"PERFORMED FLAWLESSLY", "CAMP FOREVER", "TOO MUCH IS JUST RIGHT", "GLITTER IN THE VEINS", "SICKENING WORK",

			// Physics, Math, Fluids & Shannon
			"REST FRAME ATTAINED", "LIGHT CONE PRESERVED", "ZERO ENTROPY LEAKED", "SINGULARITY AVERTED",
			"CONSERVATION PROVED", "FLUX BALANCED", "DIVERGENCE ZERO", "CURL COMPUTED", "BOUNDARY SATISFIED",
			"RESIDUE COLLECTED", "POLE CANCELED", "CONVERGENCE GUARANTEED", "ERROR CORRECTED", "BITRATE LOCKED",
			"CHANNEL CAPACITY HIT", "SYMMETRY RESTORED", "UNITARITY KEPT", "GAUGE INVARIANT", "PLANCK APPROVED",
			"CAUSALITY INTACT", "GEODESIC COMPLETED", "WAVE COLLAPSED", "TIME DILATION ENDED", "PHOTON CAUGHT",

			// Complexity, Systems, Psych & KC Davis
			"HOMEOSTASIS PRESERVED", "GALL'S LAW CIRCUMVENTED", "FEEDBACK BALANCED", "PARADIGM LOCKED IN",
			"SYSTEM SELF-HEALED", "BOTTLENECK CLEARED", "DELAY RESOLVED", "ATTRACTOR STABLE", "STRANGE LOOP CLOSED",
			"YOU DESERVE REST", "CARE IS NEUTRAL", "NO SHAME IN MESS", "RESET ACCOMPLISHED", "FUTURE YOU THANKS YOU",
			"GOOD ENOUGH WINS", "FREEDOM EMBRACED", "GAMES STOPPED", "ADULT SELF IN CHARGE", "IDENTITY SECURED",
			"ONE STEP COMPOUNDED", "CONSISTENCY HONORED", "FRICTION DEFEATED", "CHAOS HARNESSED",

			// Philosophy, Eastern, Jung & Stoic
			"BE THE CHANGE", "AMOR FATI SEALED", "SISYPHUS IS HAPPY", "THE BOULDER RESTS", "ETERNALLY RECURRED",
			"SHADOW BEFRIENDED", "INDIVIDUATION DEEPENED", "GOLD TRANSMUTED", "PHENOMENOLOGY REALIZED",
			"SPIRIT KNOWS ITSELF", "METAPHYSICS NATURALIZED", "HYPEROBJECT SURVIVED", "NON-ATTACHMENT HONORED",
			"FRUIT NOT CLAIMED", "GITA COUNSEL KEPT", "PEACE WITHIN", "STILLNESS FOUND", "NOTHING LACKING",
			"THE FOOL COMPLETES PATH", "CAVE LEFT BEHIND", "TRICKSTER SMILES", "FIRE STOLEN BACK", "KNOW THYSELF",
			"FORTUNA OUTMANEUVERED", "OBSTACLE BECAME PATH", "MIND UNSHAKEN", "CONSILIENCE SEALED",

			// Esoterica, Tarot, Qabalah & Satanism
			"INDULGE YOUR FLESH", "THE STARS ARE RIGHT", "AS ABOVE SO BELOW", "SEALED IN KETHER",
			"GROUNDED IN MALKUTH", "BANISHED CLEANLY", "SIGIL ACTIVATED", "PROPHECY FULFILLED", "NUMBER BALANCED",
			"THE TOWER STOOD", "SUN CARD DRAWN", "WORLD DANCER SPUN", "DESTINY LINES SET", "INFERNAL CHEERS",
			"HAIL THYSELF", "VITALITY HONORED", "MAGIC WORKED", "ARCANA MASTERED",

			// Political Theory, Anarchy, Ego & Power
			"ANARRES WILL BE FREE", "THE BREAD IS WON", "THE EGO RECLAIMS OWN", "NO SPOOKS REMAINING",
			"MUTUAL AID WON", "DIRECTLY ACTED", "STATE RENDERED OBSOLETE", "SOLIDARITY STAMPED", "VALUE RECOVERED",
			"FETISH UNMASKED", "IDEOLOGY PIERCED", "THE REAL TOUCHED", "SPECTACLE DEFEATED", "POWER CONSOLIDATED",
			"REPUTATION GUARDED", "FORTY-EIGHT LAWS KEPT", "HEGEMONY SHIFTED", "PROMETHEUS UNBOUND", "HOPE AUDACIOUS",

			// Sci-Fi & Andreyev
			"DUST EMULATION HALTED", "COPY THRIVING", "POLIS EXPANDED", "WORMHOLE TRAVERSED", "CLOCK WOUND UP",
			"MILLENNIUM RECORDED", "WALLS DISSOLVED", "ANSIBLE ACKNOWLEDGED", "COSMIC HORROR DELAYED",
			"STAR-SPAWN PACIFIED", "SANITY KEPT INTACT", "ENROF TRANSCENDED", "SHADANAKAR ILLUMINED", "ROSE BLOOMED",

			// Pop Culture & Classics
			"MULTIPASS APPROVED", "BREATHE IN THE STEAM", "WUBBA LUBBA DONE", "SCHWIFTY STATUS MAX",
			"BURP—ALL GOOD", "EXCELLENT INDEED", "EVERYTHING COMING UP MILHOUSE", "EMBIGGENED NOBLY",
			"TEA AT PERFECT TEMP", "HONOR FULLY RESTORED", "BALANCE TO FOUR NATIONS", "CHAKRAS FLOWING",
			"COFFEE WAS DAMN FINE", "OWLS SATISFIED", "BLACK LODGE ESCAPED", "CONGRATULATIONS SHINJI!",
			"HUMAN INSTRUMENTALITY SKIPPED", "TRUTH WAS OUT THERE", "MULDER WAS RIGHT", "VOLITION CHECK PASSED",
			"HARDCORE TO THE MEGA!", "FEAR CONQUERED", "SPICE FLOWS FREE", "SPOON NEVER EXISTED",

			// Multilingual Endings (Russian, French, German, Chinese, Japanese, Spanish, Latin, Greek, Sanskrit)
			"БЕЗ ВОЗВРАТА", "ПЕРЕМОГА!", "ВСЁ ИДЕТ ПО ПЛАНУ", "ЧИСТО И КРАСИВО", "ТАК ДЕРЖАТЬ!",
			"ДО КОНЦА!", "ХЛЕБ И СВОБОДА", "СВЕТ ПОБЕЖДАЕТ", "ПУТЬ ПРОЙДЕН", "ВСЕ БУДЕТ ХОРОШО",
			"C'EST LA VIE!", "SANS REGRETS", "FIN DE MISSION", "À LA PERFECTION", "TOUT EST DIT",
			"OHNE GNADE", "VOLLBRACHT!", "SO SEI ES", "MEISTERHAFT", "AM ENDE GUT",
			"大功告成", "圆满收官", "顺其自然", "心想事成", "万事大吉",
			"万古长青", "气韵生动", "水落石出", "功德圆满", "天下太平",
			"任務完了", "一刀両断", "完璧なり", "万歳！", "お疲れ様",
			"SIN REEMBOLSOS", "HASTA LA VICTORIA", "TODO CUMPLIDO", "NI UN PASO ATRÁS",
			"PER ASPERA AD ASTRA", "FINIS CORONAT OPUS", "MEMENTO VIVERE", "AMOR VINCIT OMNIA",
			"PANTA RHEI", "GNOSIS COMPLETE", "SHANTI SHANTI", "TAT SAT"
		]
	}
};

// ============================================================================
// CORE UTILITIES
// ============================================================================

function computeSeedHash(inputText) {
	let h = 2166136261;
	for (let i = 0; i < inputText.length; i++) {
		h ^= inputText.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	h ^= h >>> 16; h = Math.imul(h, 0x85EBCA6B);
	h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35);
	return (h ^ (h >>> 16)) >>> 0;
}

function createPrng(seed) {
	let s = (seed >>> 0) || 1;
	return () => {
		s = (s + 0x6D2B79F5) >>> 0;
		let t = Math.imul(s ^ (s >>> 15), 1 | s);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function sanitizePathSegment(text, maxLen = 40) {
	return String(text || "").replace(/\[\[[^\]]*\]\]/g, "").replace(/[\\/:*?"<>|#\[\]^%]/g, "-").replace(/\s+/g, " ").trim().slice(0, maxLen);
}

function computeIndentDepth(indentStr) {
	if (!indentStr) return 0;
	let tabs = 0, spaces = 0;
	for (let i = 0; i < indentStr.length; i++) {
		if (indentStr[i] === "\t") tabs++;
		else if (indentStr[i] === " ") spaces++;
	}
	return tabs + Math.ceil(spaces / 2);
}

async function ensureVaultFolder(vault, folderPath) {
	let cur = "";
	for (const seg of normalizePath(folderPath).split("/").filter(Boolean)) {
		cur = cur ? `${cur}/${seg}` : seg;
		if (!vault.getAbstractFileByPath(cur)) await vault.createFolder(cur);
	}
}

async function writeVaultBinary(vault, filePath, uint8Bytes) {
	const buf = uint8Bytes.buffer.slice(uint8Bytes.byteOffset, uint8Bytes.byteOffset + uint8Bytes.byteLength);
	const existing = vault.getAbstractFileByPath(filePath);
	return existing ? (await vault.modifyBinary(existing, buf), existing) : await vault.createBinary(filePath, buf);
}

async function createNoteWithOptionalTemplate(app, filePath, initialYaml, bodyContent, templatePath) {
	const tpl = (templatePath || "").trim();
	if (!tpl) return await app.vault.create(filePath, initialYaml + bodyContent);
	const tplFile = app.vault.getAbstractFileByPath(normalizePath(tpl));
	if (!tplFile) { new Notice(`Template not found at: ${tpl}`); return null; }
	let tplText = await app.vault.read(tplFile);
	const created = await app.vault.create(filePath, initialYaml);
	const templater = app.plugins?.plugins?.["templater-obsidian"]?.templater;
	if (templater?.parse_template) tplText = await templater.parse_template({ target_file: created, run_mode: 4 }, tplText);
	const finalText = tplText.includes(SETTINGS.TEMPLATE_BODY_TOKEN) ? tplText.replace(SETTINGS.TEMPLATE_BODY_TOKEN, bodyContent) : `${tplText.trimEnd()}\n\n${bodyContent}`;
	await app.vault.modify(created, finalText);
	return created;
}

async function waitForMetadataCache(app, file, maxAttempts = 20) {
	for (let a = 0; a < maxAttempts && !app.metadataCache.getFileCache(file); a++) await new Promise((r) => setTimeout(r, 50));
}

async function syncSiblingFrontmatter(app, sourceFile, targetFile, outboundLinks, linkProperties) {
	const link = `[[${targetFile.basename}]]`;
	for (const str of outboundLinks) {
		const clean = String(str).replace(/^\[\[/, "").replace(/\]\]$/, "").split("|")[0];
		const sib = app.metadataCache.getFirstLinkpathDest(clean, sourceFile.path);
		if (!sib) continue;
		await app.fileManager.processFrontMatter(sib, (fm) => {
			for (const p of linkProperties) {
				if (!Array.isArray(fm[p])) fm[p] = [];
				if (!fm[p].includes(link)) fm[p].push(link);
			}
		});
	}
}
function getVisualMixProfile(seedHash) {
	const mode = SETTINGS.VISUAL_INTENSITY || "MIXED";
	if (mode === "HYPER_VIVID") {
		return {
			MODE: "HYPER_VIVID",
			THEME_STYLE: "HYPER",
			GRADIENT_STYLE: "HYPER",
			BG_STYLE: "HYPER",
			STAMP_STYLE: "HYPER",
			USE_HARSH_BLENDS: true,
			USE_SHAKE: "HYPER",
			AUDIO_STYLE: "HYPER"
		};
	}
	if (mode === "CALM") {
		return {
			MODE: "CALM",
			THEME_STYLE: "CALM",
			GRADIENT_STYLE: "CALM",
			BG_STYLE: "CALM",
			STAMP_STYLE: "CALM",
			USE_HARSH_BLENDS: false,
			USE_SHAKE: "CALM",
			AUDIO_STYLE: "CALM"
		};
	}
	const mr = createPrng((seedHash >>> 0) ^ 0x6C8E9CF5);
	const roll = mr();
	let BG_STYLE = "HYBRID";
	let STAMP_STYLE = "HYPER";
	if (roll < 0.36) {
		BG_STYLE = "CALM";
		STAMP_STYLE = "HYPER";
	} else if (roll < 0.72) {
		BG_STYLE = "HYPER";
		STAMP_STYLE = "CALM";
	} else {
		BG_STYLE = "HYBRID";
		STAMP_STYLE = mr() < 0.5 ? "HYPER" : "CALM";
	}
	return {
		MODE: "MIXED",
		THEME_STYLE: "MIXED",
		GRADIENT_STYLE: mr() < 0.55 ? "MIXED" : "HYPER",
		BG_STYLE,
		STAMP_STYLE,
		USE_HARSH_BLENDS: false,
		USE_SHAKE: "MIXED",
		AUDIO_STYLE: "MIXED"
	};
}

function buildThemeAndBarcode(seedHash) {
	const rnd = createPrng(seedHash);
	const isDark = rnd() < 0.56;
	// Master elemental alignment derived directly from the card seed for unified visuals
	const ELEMENT_POOL = SEEDS.STAMP_ART_COMPONENTS.ELEMENTAL_STEMS;
	const MASTER_ELEMENT = ELEMENT_POOL[Math.floor(rnd() * ELEMENT_POOL.length)];
	const STAMP_ELEMENT = ELEMENT_POOL[Math.floor(rnd() * ELEMENT_POOL.length)];

	let baseHue = Math.floor(rnd() * 360);
	if (MASTER_ELEMENT === "FIRE") { baseHue = Math.floor(rnd() * 44); }
	else if (MASTER_ELEMENT === "WATER") { baseHue = 175 + Math.floor(rnd() * 55); }
	else if (MASTER_ELEMENT === "EARTH") { baseHue = 24 + Math.floor(rnd() * 34); }
	else if (MASTER_ELEMENT === "WOOD") { baseHue = 85 + Math.floor(rnd() * 68); }
	else if (MASTER_ELEMENT === "ELECTRICITY") { baseHue = 265 + Math.floor(rnd() * 60); }
	else if (MASTER_ELEMENT === "COSMIC") { baseHue = 225 + Math.floor(rnd() * 75); }
	else if (MASTER_ELEMENT === "WIND") { baseHue = 155 + Math.floor(rnd() * 45); }

	const mix = getVisualMixProfile(seedHash);
	const accentHue = mix.THEME_STYLE === "HYPER"
		? (baseHue + 95 + Math.floor(rnd() * 170)) % 360
		: (mix.THEME_STYLE === "MIXED" ? (baseHue + 55 + Math.floor(rnd() * 110)) % 360 : (baseHue + 28 + Math.floor(rnd() * 55)) % 360);
	const inkHue = mix.THEME_STYLE === "HYPER" ? (baseHue + 165 + Math.floor(rnd() * 30)) % 360 : baseHue;

	let theme;
	if (mix.THEME_STYLE === "CALM") {
		theme = isDark ? {
			IS_DARK_THEME: true, PAPER_BACKGROUND: `hsl(${baseHue}, 16%, 13%)`, TEXT_INK_COLOR: `hsl(${inkHue}, 14%, 89%)`,
			BORDER_COLOR: `hsl(${accentHue}, 42%, 56%)`, CARD_BACKGROUND: `hsla(${baseHue}, 16%, 16%, 0.90)`,
			ACCENT_BACKGROUND: `hsl(${accentHue}, 48%, 62%)`, ACCENT_INK: "#111318", BUTTON_TEXT: "#111318",
			INK_BLEND_MODE: "source-over", BASE_HUE: baseHue, ACCENT_HUE: accentHue,
			MASTER_ELEMENT: MASTER_ELEMENT, STAMP_ELEMENT: STAMP_ELEMENT
		} : {
			IS_DARK_THEME: false, PAPER_BACKGROUND: `hsl(${baseHue}, 28%, 94%)`, TEXT_INK_COLOR: `hsl(${inkHue}, 20%, 19%)`,
			BORDER_COLOR: `hsl(${accentHue}, 42%, 44%)`, CARD_BACKGROUND: `hsla(${baseHue}, 28%, 98%, 0.92)`,
			ACCENT_BACKGROUND: `hsl(${accentHue}, 50%, 52%)`, ACCENT_INK: "#ffffff", BUTTON_TEXT: "#ffffff",
			INK_BLEND_MODE: "source-over", BASE_HUE: baseHue, ACCENT_HUE: accentHue,
			MASTER_ELEMENT: MASTER_ELEMENT, STAMP_ELEMENT: STAMP_ELEMENT
		};
	} else if (mix.THEME_STYLE === "MIXED") {
		const mixedBlend = mix.STAMP_STYLE === "CALM" ? "source-over" : (isDark ? "screen" : "multiply");
		theme = isDark ? {
			IS_DARK_THEME: true, PAPER_BACKGROUND: `hsl(${baseHue}, 26%, 10%)`, TEXT_INK_COLOR: `hsl(${inkHue}, 22%, 92%)`,
			BORDER_COLOR: `hsl(${accentHue}, 68%, 58%)`, CARD_BACKGROUND: `hsla(${baseHue}, 24%, 12%, 0.85)`,
			ACCENT_BACKGROUND: `hsl(${accentHue}, 70%, 54%)`, ACCENT_INK: "#0b0c10", BUTTON_TEXT: "#0b0c10",
			INK_BLEND_MODE: mixedBlend, BASE_HUE: baseHue, ACCENT_HUE: accentHue,
			MASTER_ELEMENT: MASTER_ELEMENT, STAMP_ELEMENT: STAMP_ELEMENT
		} : {
			IS_DARK_THEME: false, PAPER_BACKGROUND: `hsl(${baseHue}, 34%, 93%)`, TEXT_INK_COLOR: `hsl(${inkHue}, 28%, 14%)`,
			BORDER_COLOR: `hsl(${accentHue}, 64%, 40%)`, CARD_BACKGROUND: `hsla(${baseHue}, 34%, 97%, 0.87)`,
			ACCENT_BACKGROUND: `hsl(${accentHue}, 68%, 46%)`, ACCENT_INK: "#ffffff", BUTTON_TEXT: "#ffffff",
			INK_BLEND_MODE: mixedBlend, BASE_HUE: baseHue, ACCENT_HUE: accentHue,
			MASTER_ELEMENT: MASTER_ELEMENT, STAMP_ELEMENT: STAMP_ELEMENT
		};
	} else {
		theme = isDark ? {
			IS_DARK_THEME: true, PAPER_BACKGROUND: `hsl(${baseHue}, 34%, 6%)`, TEXT_INK_COLOR: `hsl(${inkHue}, 28%, 94%)`,
			BORDER_COLOR: `hsl(${accentHue}, 86%, 62%)`, CARD_BACKGROUND: `hsla(${baseHue}, 30%, 8%, 0.78)`,
			ACCENT_BACKGROUND: `hsl(${accentHue}, 84%, 56%)`, ACCENT_INK: "#0b0c10", BUTTON_TEXT: "#0b0c10",
			INK_BLEND_MODE: "screen", BASE_HUE: baseHue, ACCENT_HUE: accentHue,
			MASTER_ELEMENT: MASTER_ELEMENT, STAMP_ELEMENT: STAMP_ELEMENT
		} : {
			IS_DARK_THEME: false, PAPER_BACKGROUND: `hsl(${baseHue}, 36%, 94%)`, TEXT_INK_COLOR: `hsl(${inkHue}, 38%, 10%)`,
			BORDER_COLOR: `hsl(${accentHue}, 78%, 34%)`, CARD_BACKGROUND: `hsla(${baseHue}, 38%, 97%, 0.80)`,
			ACCENT_BACKGROUND: `hsl(${accentHue}, 80%, 40%)`, ACCENT_INK: "#ffffff", BUTTON_TEXT: "#ffffff",
			INK_BLEND_MODE: "multiply", BASE_HUE: baseHue, ACCENT_HUE: accentHue,
			MASTER_ELEMENT: MASTER_ELEMENT, STAMP_ELEMENT: STAMP_ELEMENT
		};
	}

	const seedStr = String(seedHash);
	const glyphs = mix.THEME_STYLE === "HYPER"
		? SEEDS.STAMP_ART_COMPONENTS.BARCODE_GLYPHS
		: (mix.THEME_STYLE === "MIXED" ? ["█", "▉", "▌", "▎", "▓", "▒", "║", "|"] : ["█", "▌", "▎", "|"]);
	const barcodeItems = [];
	let htmlSpans = "";
	for (let i = 0; i < (mix.THEME_STYLE === "CALM" ? 22 : 28); i++) {
		const digit = Number(seedStr[i % seedStr.length]);
		const gIdx = Math.floor((rnd() * 0.7 + (digit / 10) * 0.3) * glyphs.length) % glyphs.length;
		const seg = glyphs[gIdx].repeat(1 + Math.floor(rnd() * 2)) + (rnd() < 0.35 ? " " : "");
		const useAcc = rnd() < 0.38;
		const sat = mix.THEME_STYLE === "HYPER" ? (useAcc ? 78 : 20) : (mix.THEME_STYLE === "MIXED" ? (useAcc ? 56 : 20) : (useAcc ? 34 : 16));
		const lit = mix.THEME_STYLE === "CALM"
			? (isDark ? 64 + Math.floor(rnd() * 14) : 34 + Math.floor(rnd() * 16))
			: (isDark ? 60 + Math.floor(rnd() * 28) : 16 + Math.floor(rnd() * 26));
		const color = `hsl(${useAcc ? accentHue : baseHue}, ${sat}%, ${lit}%)`;
		barcodeItems.push({ TEXT: seg, COLOR: color });
		htmlSpans += `<span style="color:${color};">${seg}</span>`;
	}
	const seedLabel = `SEED: ${seedStr}`;
	const markdownHtml = `<code style="background: transparent; font-size: 1.05em;">${htmlSpans}<span style="color: #a1a1aa;">  ${seedLabel}</span></code>`;
	return { theme, barcodeItems, seedLabel, markdownHtml, nextPrng: rnd };
}

function appendWikilinkText(app, containerEl, fullText, sourcePath) {
	if (!fullText.includes("[[")) { containerEl.textContent = fullText; return; }
	containerEl.empty();
	for (const seg of fullText.split(/(\[\[[^\]]+\]\])/g)) {
		if (seg.startsWith("[[") && seg.endsWith("]]")) {
			const inner = seg.slice(2, -2);
			const pipe = inner.indexOf("|");
			const target = (pipe >= 0 ? inner.slice(0, pipe) : inner).trim();
			const label = (pipe >= 0 ? inner.slice(pipe + 1) : seg).trim();
			const link = document.createElement("a");
			link.className = "internal-link stamp-internal-link";
			link.textContent = label;
			link.addEventListener("click", (ev) => { ev.preventDefault(); ev.stopPropagation(); app.workspace.openLinkText(target, sourcePath || "", false); });
			containerEl.appendChild(link);
		} else if (seg.length > 0) {
			containerEl.appendChild(document.createTextNode(seg));
		}
	}
}

// ============================================================================
// VFX TECHNICAL DIRECTOR RENDER ENGINE: NOISE LIB, 1000+ UNICODE, 31 SOLVERS
// ============================================================================

let CACHED_UNICODE_LIB = null;
function getMeasuredUnicodeLib() {
	if (CACHED_UNICODE_LIB) return CACHED_UNICODE_LIB;
	const ranges = [
		[0x0020, 0x007E], [0x00A1, 0x00FF], [0x0391, 0x03C9], [0x0400, 0x045F],
		[0x16A0, 0x16EA], [0x2190, 0x2360], [0x2500, 0x25FF], [0x2700, 0x277F],
		[0x2800, 0x28FF], [0x30A1, 0x30FA], [0x4E00, 0x4EE0]
	];
	const mc = document.createElement("canvas");
	mc.width = 16; mc.height = 16;
	const mctx = mc.getContext("2d", { willReadFrequently: true });
	const measured = [];

	for (const [start, end] of ranges) {
		for (let cp = start; cp <= end; cp++) {
			const ch = String.fromCodePoint(cp);
			if (cp === 0x0020 || cp === 0x2800) { measured.push({ ch, score: 0 }); continue; }
			mctx.fillStyle = "#000"; mctx.fillRect(0, 0, 16, 16);
			mctx.fillStyle = "#fff"; mctx.font = "12px 'Fira Code', Consolas, monospace";
			mctx.textAlign = "center"; mctx.textBaseline = "middle";
			mctx.fillText(ch, 8, 8);
			const data = mctx.getImageData(0, 0, 16, 16).data;
			let mass = 0, minX = 16, maxX = -1;
			for (let y = 0; y < 16; y++) {
				for (let x = 0; x < 16; x++) {
					const lum = data[(y * 16 + x) * 4];
					if (lum > 12) { mass += lum / 255; if (x < minX) minX = x; if (x > maxX) maxX = x; }
				}
			}
			if (mass === 0) continue;
			measured.push({ ch, score: mass * 0.8 + ((maxX - minX + 1) / 16) * 20 });
		}
	}
	measured.sort((a, b) => a.score - b.score);
	CACHED_UNICODE_LIB = measured.map((m) => m.ch);
	return CACHED_UNICODE_LIB;
}

function createNoiseLibrary(seed) {
	const perm = new Uint8Array(512);
	const rnd = createPrng(seed ^ 0x517CC1B7);
	const p = new Uint8Array(256);
	for (let i = 0; i < 256; i++) p[i] = i;
	for (let i = 255; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
	for (let i = 0; i < 512; i++) perm[i] = p[i & 255];

	const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
	const lerp = (a, b, t) => a + (b - a) * t;
	const grad = (h, x, y) => { const g = h & 7, u = g < 4 ? x : y, v = g < 4 ? y : x; return ((g & 1) ? -u : u) + ((g & 2) ? -2 * v : 2 * v); };

	const perlin = (x, y) => {
		const xi = Math.floor(x) & 255, yi = Math.floor(y) & 255, xf = x - Math.floor(x), yf = y - Math.floor(y);
		const u = fade(xf), v = fade(yf);
		const aa = perm[perm[xi] + yi], ab = perm[perm[xi] + yi + 1], ba = perm[perm[xi + 1] + yi], bb = perm[perm[xi + 1] + yi + 1];
		return Math.max(0, Math.min(1, 0.5 + 0.25 * lerp(lerp(grad(aa, xf, yf), grad(ba, xf - 1, yf), u), lerp(grad(ab, xf, yf - 1), grad(bb, xf - 1, yf - 1), u), v)));
	};

	const fbm = (x, y, oct = 3) => {
		let v = 0, a = 0.5, f = 1, n = 0;
		for (let o = 0; o < oct; o++) { v += perlin(x * f, y * f) * a; n += a; a *= 0.5; f *= 2.04; }
		return v / n;
	};

	const billow = (x, y, oct = 3) => {
		let v = 0, a = 0.5, f = 1, n = 0;
		for (let o = 0; o < oct; o++) { v += Math.abs(perlin(x * f, y * f) * 2 - 1) * a; n += a; a *= 0.5; f *= 2.07; }
		return v / n;
	};

	const ridge = (x, y, oct = 3) => {
		let v = 0, a = 0.5, f = 1, n = 0;
		for (let o = 0; o < oct; o++) { const r = 1 - Math.abs(perlin(x * f, y * f) * 2 - 1); v += r * r * a; n += a; a *= 0.5; f *= 2.09; }
		return v / n;
	};

	const worley = (x, y, manhattan = false) => {
		const ix = Math.floor(x), iy = Math.floor(y);
		let d1 = 9, d2 = 9;
		for (let dy = -1; dy <= 1; dy++) {
			for (let dx = -1; dx <= 1; dx++) {
				const cx = ix + dx, cy = iy + dy;
				const h = perm[(perm[cx & 255] + (cy & 255)) & 255];
				const px = cx + (h & 15) / 15, py = cy + ((h >> 4) & 15) / 15;
				const dist = manhattan ? (Math.abs(px - x) + Math.abs(py - y)) : Math.hypot(px - x, py - y);
				if (dist < d1) { d2 = d1; d1 = dist; } else if (dist < d2) d2 = dist;
			}
		}
		return { f1: Math.min(1, d1), edge: Math.min(1, d2 - d1) };
	};

	const curl = (x, y) => {
		const e = 0.025;
		return [(fbm(x, y + e, 2) - fbm(x, y - e, 2)) / (2 * e), -(fbm(x + e, y, 2) - fbm(x - e, y, 2)) / (2 * e)];
	};

	const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
	const bayer = (x, y) => BAYER[y & 3][x & 3] / 16;

	return { perlin, fbm, billow, ridge, worley, curl, bayer };
}

function buildMultiStopGradient(seed, isDark, theme = null) {
	const rnd = createPrng(seed ^ 0xA1B2C3D4);
	// Unify palette with theme BASE_HUE / ACCENT_HUE while allowing vivid high-contrast ArtTab palette modes
	let h0 = Math.floor(rnd() * 360);
	let h1 = (h0 + 35 + Math.floor(rnd() * 75)) % 360;
	let h2 = (h0 + 135 + Math.floor(rnd() * 80)) % 360;
	let h3 = (h2 + 45 + Math.floor(rnd() * 65)) % 360;
	if (theme && typeof theme.BASE_HUE === "number") {
		h0 = theme.BASE_HUE;
		h1 = (theme.BASE_HUE + 30 + Math.floor(rnd() * 65)) % 360;
		h2 = theme.ACCENT_HUE;
		h3 = (theme.ACCENT_HUE + 45 + Math.floor(rnd() * 75)) % 360;
	}

	const hslRgb = (h, s, l) => {
		s /= 100; l /= 100;
		const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
		const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
		return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
	};

	const PALETTE_MODE = Math.floor(rnd() * 4);
	const mix = getVisualMixProfile(seed);
	let stops = [];
	if (mix.GRADIENT_STYLE === "CALM") {
		const CALM_H1 = (h0 + 18 + Math.floor(rnd() * 28)) % 360;
		const CALM_H2 = (h0 + 42 + Math.floor(rnd() * 48)) % 360;
		const CALM_MODE = Math.floor(rnd() * 3);
		if (CALM_MODE === 0) {
			stops = isDark
				? [hslRgb(h0, 16, 14), hslRgb(h0, 24, 20), hslRgb(CALM_H1, 30, 27), hslRgb(CALM_H2, 34, 34), hslRgb(CALM_H2, 28, 44)]
				: [hslRgb(h0, 28, 95), hslRgb(h0, 34, 89), hslRgb(CALM_H1, 38, 83), hslRgb(CALM_H2, 40, 76), hslRgb(CALM_H2, 36, 66)];
		} else if (CALM_MODE === 1) {
			stops = isDark
				? [hslRgb(h0, 14, 13), hslRgb(h0, 18, 18), hslRgb(CALM_H1, 22, 24), hslRgb(CALM_H1, 26, 30), hslRgb(CALM_H2, 28, 38)]
				: [hslRgb(h0, 18, 95), hslRgb(h0, 20, 90), hslRgb(CALM_H1, 24, 84), hslRgb(CALM_H1, 28, 77), hslRgb(CALM_H2, 30, 68)];
		} else {
			stops = isDark
				? [hslRgb(h0, 28, 13), hslRgb(h0, 38, 21), hslRgb(CALM_H1, 44, 29), hslRgb(CALM_H2, 46, 37), hslRgb(CALM_H2, 42, 47)]
				: [hslRgb(h0, 34, 92), hslRgb(h0, 42, 85), hslRgb(CALM_H1, 46, 78), hslRgb(CALM_H2, 48, 70), hslRgb(CALM_H2, 44, 58)];
		}
	} else if (mix.GRADIENT_STYLE === "MIXED") {
		// Rich Indie / Balatro Arcade Palette (vibrant & artsy without neon eye-burn)
		stops = isDark
			? [hslRgb(h0, 42, 11), hslRgb(h0, 58, 24), hslRgb(h1, 68, 42), hslRgb(h2, 74, 54), hslRgb(h3, 72, 72)]
			: [hslRgb(h0, 40, 93), hslRgb(h0, 56, 78), hslRgb(h1, 66, 60), hslRgb(h2, 70, 44), hslRgb(h3, 64, 26)];
	} else if (PALETTE_MODE === 0) {
		// Vivid high-saturation chromatic ramp
		if (isDark) {
			stops = [[4, 5, 8], hslRgb(h0, 82, 26), hslRgb(h1, 95, 52), hslRgb(h2, 98, 64), hslRgb(h3, 98, 86)];
		} else {
			stops = [[248, 247, 244], hslRgb(h0, 62, 72), hslRgb(h1, 90, 48), hslRgb(h2, 94, 34), [10, 12, 16]];
		}
	} else if (PALETTE_MODE === 1) {
		// Acid / EGA / Cyber neon contrast stops
		if (isDark) {
			stops = [[5, 4, 10], hslRgb(h0, 96, 36), hslRgb(h2, 100, 56), hslRgb((h2 + 120) % 360, 100, 62), [250, 252, 255]];
		} else {
			stops = [[252, 252, 250], hslRgb(h2, 96, 54), hslRgb(h0, 92, 42), hslRgb((h2 + 180) % 360, 88, 30), [8, 8, 14]];
		}
	} else if (PALETTE_MODE === 2) {
		// Brutalist monochrome + sudden single vivid punch stop
		if (isDark) {
			stops = [[6, 6, 8], [46, 48, 54], hslRgb(h2, 100, 58), [215, 220, 226], [252, 252, 255]];
		} else {
			stops = [[248, 248, 246], [190, 194, 200], hslRgb(h2, 96, 46), [38, 40, 46], [8, 8, 12]];
		}
	} else {
		// Bauhaus primary / CMYK poster blocks
		if (isDark) {
			stops = [[8, 9, 14], hslRgb(h0, 88, 34), hslRgb((h0 + 120) % 360, 92, 54), hslRgb((h0 + 240) % 360, 94, 62), [252, 248, 232]];
		} else {
			stops = [[250, 246, 235], hslRgb(h0, 88, 56), hslRgb((h0 + 120) % 360, 86, 44), hslRgb((h0 + 240) % 360, 90, 32), [14, 14, 18]];
		}
	}

	const sampleRgb = (t) => {
		const ct = Math.max(0, Math.min(0.9999, t)) * (stops.length - 1), i = Math.floor(ct), fr = ct - i;
		const c0 = stops[i], c1 = stops[i + 1];
		return [Math.round(c0[0] + (c1[0] - c0[0]) * fr), Math.round(c0[1] + (c1[1] - c0[1]) * fr), Math.round(c0[2] + (c1[2] - c0[2]) * fr)];
	};
	const sample = (t, alpha = 1) => {
		const [r, g, b] = sampleRgb(t);
		return alpha >= 0.99 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
	};
	return { stops, sample, sampleRgb, hues: [h0, h1, h2, h3] };
}

function computeScalarFields(fw, fh, seed) {
	const rnd = createPrng(seed ^ 0x42F0E1EB);
	const nlib = createNoiseLibrary(seed);
	const freq = 0.014 + rnd() * 0.036;
	const ang = rnd() * Math.PI * 2;
	const dist = rnd() * 14.0;
	const ox = Math.cos(ang) * dist, oy = Math.sin(ang) * dist;
	const dirt = rnd() < 0.55 ? rnd() * 0.24 : 0;

	const total = fw * fh;
	const warp = new Float32Array(total), ridge = new Float32Array(total), cell = new Float32Array(total);
	const manhattan = rnd() < 0.4;
	const warpAmp = 1.1 + rnd() * 2.5;

	for (let y = 0; y < fh; y++) {
		for (let x = 0; x < fw; x++) {
			const i = y * fw + x;
			const nx = x * freq + ox, ny = y * freq + oy;
			const f = nlib.fbm(nx, ny, 3);
			const wv = nlib.fbm(nx + f * warpAmp, ny + nlib.billow(nx + 4.3, ny + 1.9, 2) * warpAmp, 3);
			const rv = nlib.ridge(nx + wv * 0.9, ny - wv * 0.9, 3);
			const wRes = nlib.worley(nx * 1.4 + wv * 0.6, ny * 1.4 + f * 0.6, manhattan);
			const sp = dirt > 0 ? (rnd() - 0.5) * dirt : 0;
			warp[i] = Math.max(0, Math.min(1, wv + sp));
			ridge[i] = Math.max(0, Math.min(1, rv + sp * 0.7));
			cell[i] = Math.max(0, Math.min(1, wRes.edge * 0.6 + (1 - wRes.f1) * 0.4 + sp * 0.5));
		}
	}

	const sampleArr = (arr, px, py, W, H) => {
		const ix = Math.max(0, Math.min(fw - 1, Math.floor((px / W) * fw)));
		const iy = Math.max(0, Math.min(fh - 1, Math.floor((py / H) * fh)));
		return arr[iy * fw + ix];
	};
	return { fw, fh, warp, ridge, cell, nlib, sampleArr, freq, ox, oy };
}

function drawCalmStyleLayer(ctx, w, h, styleKey, seed, fields, grad, isDark, options = {}) {
	const rnd = createPrng(seed ^ hashStrCompat(`CALM_${styleKey}`));
	ctx.save();

	if (styleKey === "CALM_SOLID_PAPER") {
		ctx.fillStyle = grad.sample(0.14, 1);
		ctx.fillRect(0, 0, w, h);
		for (let i = 0; i < 140; i++) {
			ctx.fillStyle = grad.sample(rnd() < 0.5 ? 0.05 : 0.45, 0.08);
			ctx.fillRect(rnd() * w, rnd() * h, 2, 2);
		}
		ctx.strokeStyle = grad.sample(0.65, 0.28);
		ctx.lineWidth = 2;
		ctx.strokeRect(24, 24, w - 48, h - 48);
	} else if (styleKey === "CALM_PASTEL_WASH") {
		const lg = ctx.createLinearGradient(0, 0, w, h);
		lg.addColorStop(0, grad.sample(0.08, 1));
		lg.addColorStop(0.5, grad.sample(0.32, 1));
		lg.addColorStop(1, grad.sample(0.55, 1));
		ctx.fillStyle = lg;
		ctx.fillRect(0, 0, w, h);
		for (let b = 0; b < 3; b++) {
			const bx = w * (0.15 + rnd() * 0.7), by = h * (0.15 + rnd() * 0.7);
			const br = Math.max(w, h) * (0.38 + rnd() * 0.35);
			const rg = ctx.createRadialGradient(bx, by, 0, bx, by, br);
			rg.addColorStop(0, grad.sample(0.45 + b * 0.2, 0.42));
			rg.addColorStop(1, grad.sample(0.45 + b * 0.2, 0));
			ctx.fillStyle = rg;
			ctx.fillRect(0, 0, w, h);
		}
	} else if (styleKey === "CALM_BALATRO_SWIRL") {
		const bw = 220, bh = 160;
		const off = document.createElement("canvas"); off.width = bw; off.height = bh;
		const octx = off.getContext("2d"); const img = octx.createImageData(bw, bh);
		const spin = 1.6 + rnd() * 2.2, scale = 2.4 + rnd() * 1.8;
		const ph1 = rnd() * 6.28, ph2 = rnd() * 6.28;
		for (let y = 0; y < bh; y++) {
			for (let x = 0; x < bw; x++) {
				const ux = (x / bw - 0.5) * 2.0, uy = (y / bh - 0.5) * 2.0;
				const r = Math.hypot(ux, uy), ang = Math.atan2(uy, ux);
				const n = fields.nlib.fbm(ux * 1.4 + fields.ox, uy * 1.4 + fields.oy, 2);
				const swirl = Math.sin(r * scale - ang * spin + n * 2.6 + ph1) * 0.5 + 0.5;
				const ribbon = Math.cos(ux * 2.2 - uy * 1.9 + swirl * 2.1 + ph2) * 0.5 + 0.5;
				const [cr, cg, cb] = grad.sampleRgb(swirl * 0.58 + ribbon * 0.42);
				const idx = (y * bw + x) * 4;
				img.data[idx] = cr; img.data[idx + 1] = cg; img.data[idx + 2] = cb; img.data[idx + 3] = 255;
			}
		}
		octx.putImageData(img, 0, 0);
		ctx.imageSmoothingEnabled = true;
		ctx.drawImage(off, 0, 0, w, h);
	} else if (styleKey === "CALM_GEOMETRIC_MINIMAL" || styleKey === "BAUHAUS_PILLS" || styleKey === "TREEMAP_MICROPATTERNS" || styleKey === "METAL_DATAMOSH") {
		ctx.fillStyle = grad.sample(0.1, 1);
		ctx.fillRect(0, 0, w, h);
		const count = 3 + Math.floor(rnd() * 4);
		for (let i = 0; i < count; i++) {
			ctx.fillStyle = grad.sample(0.28 + (i / count) * 0.58, 0.46);
			const kind = Math.floor(rnd() * 3);
			if (kind === 0) {
				ctx.beginPath();
				ctx.arc(w * (0.1 + rnd() * 0.8), h * (0.1 + rnd() * 0.8), Math.min(w, h) * (0.14 + rnd() * 0.24), 0, Math.PI * 2);
				ctx.fill();
			} else if (kind === 1) {
				const rx = w * rnd() * 0.6, ry = h * rnd() * 0.6, rw = w * (0.22 + rnd() * 0.35), rh = h * (0.16 + rnd() * 0.3);
				ctx.beginPath();
				if (ctx.roundRect) ctx.roundRect(rx, ry, rw, rh, 28);
				else ctx.rect(rx, ry, rw, rh);
				ctx.fill();
			} else {
				ctx.beginPath();
				ctx.arc(w * rnd(), h * rnd(), Math.min(w, h) * (0.2 + rnd() * 0.25), 0, Math.PI);
				ctx.closePath();
				ctx.fill();
			}
		}
	} else if (styleKey === "FIRE_RAYTRACE_GLASS" || styleKey === "METAL_RIPPLE") {
		drawCalmStyleLayer(ctx, w, h, "CALM_PASTEL_WASH", seed, fields, grad, isDark, options);
		for (let i = 0; i < 3; i++) {
			const px = w * (0.1 + rnd() * 0.48), py = h * (0.1 + rnd() * 0.48);
			const pw = w * (0.25 + rnd() * 0.32), ph = h * (0.22 + rnd() * 0.32);
			ctx.fillStyle = grad.sample(0.35 + i * 0.2, 0.26);
			ctx.strokeStyle = grad.sample(0.7, 0.42);
			ctx.lineWidth = 2;
			ctx.beginPath();
			if (ctx.roundRect) ctx.roundRect(px, py, pw, ph, 16); else ctx.rect(px, py, pw, ph);
			ctx.fill(); ctx.stroke();
		}
	} else if (styleKey === "FIRE_SUN" || styleKey === "WATER_FLUID" || styleKey === "EARTH_TERRAIN" || styleKey === "METAL_TR4NS") {
		const pw = 160, ph = 112;
		const off = document.createElement("canvas"); off.width = pw; off.height = ph;
		const octx = off.getContext("2d"); const img = octx.createImageData(pw, ph);
		for (let y = 0; y < ph; y++) {
			for (let x = 0; x < pw; x++) {
				const v = fields.sampleArr(fields.warp, (x / pw) * w, (y / ph) * h, w, h);
				const stepped = styleKey === "EARTH_TERRAIN" || styleKey === "METAL_TR4NS" ? Math.round(v * 6) / 6 : v;
				const [cr, cg, cb] = grad.sampleRgb(stepped * 0.78);
				const idx = (y * pw + x) * 4;
				img.data[idx] = cr; img.data[idx + 1] = cg; img.data[idx + 2] = cb; img.data[idx + 3] = 255;
			}
		}
		octx.putImageData(img, 0, 0);
		ctx.imageSmoothingEnabled = true;
		ctx.drawImage(off, 0, 0, w, h);
	} else if (styleKey === "FIRE_SMOKE" || styleKey === "METAL_EM" || styleKey === "METAL_NAZCA") {
		ctx.fillStyle = grad.sample(0.1, 1); ctx.fillRect(0, 0, w, h);
		ctx.lineCap = "round"; ctx.lineWidth = 5;
		for (let s = 0; s < 10; s++) {
			let sx = rnd() * w, sy = rnd() * h;
			ctx.strokeStyle = grad.sample(0.3 + (s / 10) * 0.55, 0.28);
			ctx.beginPath(); ctx.moveTo(sx, sy);
			for (let k = 0; k < 24; k++) {
				const [cx, cy] = fields.nlib.curl(sx * 0.004 + fields.ox, sy * 0.004 + fields.oy);
				sx += cx * 22 + 10; sy += cy * 22;
				ctx.lineTo(sx, sy);
			}
			ctx.stroke();
		}
	} else if (styleKey === "FIRE_MOIRE" || styleKey === "PIXEL_DRIP_CURTAIN" || styleKey === "WATER_WATERFALL") {
		const cols = 14 + Math.floor(rnd() * 8), cw = w / cols;
		for (let c = 0; c < cols; c++) {
			const v = fields.nlib.fbm(c * 0.22 + fields.ox, fields.oy, 2);
			const g = ctx.createLinearGradient(0, 0, 0, h);
			g.addColorStop(0, grad.sample(v * 0.6, 0.65));
			g.addColorStop(1, grad.sample(0.2 + v * 0.5, 0.25));
			ctx.fillStyle = g;
			ctx.fillRect(c * cw, 0, cw + 1, h);
		}
	} else if (styleKey === "AIR_CLOUDS_GUSTS" || styleKey === "BOKEH_CONSTELLATION") {
		ctx.fillStyle = grad.sample(0.12, 1); ctx.fillRect(0, 0, w, h);
		for (let i = 0; i < 20; i++) {
			const bx = rnd() * w, by = rnd() * h, br = 36 + rnd() * 95;
			const rg = ctx.createRadialGradient(bx, by, 0, bx, by, br);
			const t = 0.28 + rnd() * 0.55;
			rg.addColorStop(0, grad.sample(t, 0.42));
			rg.addColorStop(1, grad.sample(t, 0));
			ctx.fillStyle = rg;
			ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
		}
	} else if (styleKey === "OPART_CHECKER_WARP" || styleKey === "WATER_LIFE" || styleKey === "ASCII_SYMMETRY_TOTEM") {
		const cols = 10, rows = 7, cw = w / cols, ch = h / rows;
		for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
			const v = fields.sampleArr(fields.warp, c * cw, r * ch, w, h);
			ctx.fillStyle = grad.sample(((r + c) % 2 === 0 ? 0.18 : 0.34) + v * 0.22, 0.75);
			ctx.fillRect(c * cw, r * ch, cw + 1, ch + 1);
		}
	} else if (styleKey === "MOIRE_ORBITALS" || styleKey === "SPIRO_MESH") {
		ctx.fillStyle = grad.sample(0.1, 1); ctx.fillRect(0, 0, w, h);
		const cx = w * (0.35 + rnd() * 0.3), cy = h * (0.35 + rnd() * 0.3);
		for (let r = 1; r <= 4; r++) {
			ctx.strokeStyle = grad.sample(0.25 + r * 0.15, 0.34);
			ctx.lineWidth = 10 + r * 3;
			ctx.beginPath();
			ctx.arc(cx, cy, Math.min(w, h) * (0.1 + r * 0.11), 0, Math.PI * 2);
			ctx.stroke();
		}
	} else if (styleKey === "HALFTONE_MATRIX" || styleKey === "EARTH_PHYLLOTAXIS" || styleKey === "AIR_GRAVITY") {
		ctx.fillStyle = grad.sample(0.12, 1); ctx.fillRect(0, 0, w, h);
		const cx = w * 0.5, cy = h * 0.5, maxR = Math.min(w, h) * 0.55;
		for (let i = 1; i < 130; i++) {
			const t = i / 130, rad = Math.sqrt(t) * maxR, ang = i * 2.39996;
			ctx.fillStyle = grad.sample(0.25 + t * 0.6, 0.45);
			ctx.beginPath();
			ctx.arc(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, 5 + t * 8, 0, Math.PI * 2);
			ctx.fill();
		}
	} else if (styleKey === "WATER_LINEFIELDS") {
		ctx.fillStyle = grad.sample(0.12, 1); ctx.fillRect(0, 0, w, h);
		ctx.lineCap = "round"; ctx.lineWidth = 3;
		const step = 34;
		for (let y = step * 0.5; y < h; y += step) for (let x = step * 0.5; x < w; x += step) {
			const v = fields.sampleArr(fields.warp, x, y, w, h), ang = v * Math.PI;
			ctx.strokeStyle = grad.sample(0.3 + v * 0.45, 0.38);
			ctx.beginPath();
			ctx.moveTo(x - Math.cos(ang) * 9, y - Math.sin(ang) * 9);
			ctx.lineTo(x + Math.cos(ang) * 9, y + Math.sin(ang) * 9);
			ctx.stroke();
		}
	} else if (styleKey === "EARTH_SAND") {
		ctx.fillStyle = grad.sample(0.1, 1); ctx.fillRect(0, 0, w, h);
		for (let b = 0; b < 5; b++) {
			const baseY = h * (0.2 + b * 0.16);
			ctx.fillStyle = grad.sample(0.2 + b * 0.14, 0.52);
			ctx.beginPath(); ctx.moveTo(0, h);
			for (let x = 0; x <= w; x += 24) ctx.lineTo(x, baseY + Math.sin(x * 0.008 + b + fields.ox) * 28);
			ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
		}
	} else if (styleKey === "EARTH_LTREE") {
		ctx.fillStyle = grad.sample(0.1, 1); ctx.fillRect(0, 0, w, h);
		ctx.lineCap = "round";
		const grow = (x, y, len, ang, d) => {
			if (d <= 0) return;
			const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
			ctx.strokeStyle = grad.sample(0.35 + (1 - d / 5) * 0.45, 0.45);
			ctx.lineWidth = d * 2.4;
			ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke();
			grow(ex, ey, len * 0.72, ang - 0.36, d - 1);
			grow(ex, ey, len * 0.72, ang + 0.34, d - 1);
		};
		grow(w * 0.5, h * 0.96, Math.min(w, h) * 0.22, -Math.PI * 0.5, 5);
	} else if (styleKey === "EARTH_LIITH3D") {
		ctx.fillStyle = grad.sample(0.1, 1); ctx.fillRect(0, 0, w, h);
		const tw = 36, th = 18, ox = w * 0.5, oy = h * 0.32;
		for (let vx = 0; vx < 6; vx++) for (let vy = 0; vy < 6; vy++) {
			const hVal = fields.nlib.fbm(vx * 0.35 + fields.ox, vy * 0.35 + fields.oy, 2);
			const zPx = 18 + Math.floor(hVal * 42);
			const sx = ox + (vx - vy) * tw, sy = oy + (vx + vy) * th - zPx;
			ctx.fillStyle = grad.sample(0.28 + hVal * 0.5, 0.75);
			ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + tw, sy + th); ctx.lineTo(sx, sy + th * 2); ctx.lineTo(sx - tw, sy + th); ctx.closePath(); ctx.fill();
		}
	} else if (styleKey === "WARPED_MANTRA_TYPE") {
		ctx.fillStyle = grad.sample(0.12, 1); ctx.fillRect(0, 0, w, h);
		const label = String(options.taskText || "COMPLETE").replace(/\[\[[^\]]*\]\]/g, "").trim().toUpperCase() || "COMPLETE";
		ctx.fillStyle = grad.sample(0.55, 0.14);
		ctx.font = "bold 34px 'Fira Code', Consolas, monospace";
		for (let y = 24; y < h; y += 54) ctx.fillText(`${label} • ${label} • ${label}`, -((y * 3) % 180), y);
	} else if (styleKey === "COSMIC_PLANETARY_FIELD") {
		drawCalmStyleLayer(ctx, w, h, "CALM_PASTEL_WASH", seed, fields, grad, isDark, options);
		for (let s = 0; s < 24; s++) {
			ctx.fillStyle = grad.sample(0.75, 0.45);
			ctx.beginPath(); ctx.arc(rnd() * w, rnd() * h, 1.5 + rnd() * 2, 0, Math.PI * 2); ctx.fill();
		}
		const px = w * (0.28 + rnd() * 0.44), py = h * (0.28 + rnd() * 0.44), pr = Math.min(w, h) * 0.16;
		ctx.fillStyle = grad.sample(0.62, 0.52);
		ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
	} else {
		drawCalmStyleLayer(ctx, w, h, "CALM_BALATRO_SWIRL", seed, fields, grad, isDark, options);
	}

	ctx.restore();
}

function drawVfxStyleLayer(ctx, w, h, styleKey, seed, fields, grad, isDark, options = {}) {
	if (styleKey.startsWith("CALM_") || options.forceCalm || SETTINGS.VISUAL_INTENSITY === "CALM") {
		return drawCalmStyleLayer(ctx, w, h, styleKey, seed, fields, grad, isDark, options);
	}
	const rnd = createPrng(seed ^ hashStrCompat(styleKey));
	const frames = options.frames || Math.floor(150 + rnd() * 2200);
	const gridScale = options.gridScale || (0.35 + rnd() * 1.85);
	const fillOpacity = options.fillOpacity ?? (0.35 + rnd() * 0.65);

	if (styleKey === "FIRE_RAYTRACE_GLASS") {
		const rw = 420, rh = 294;
		const off = document.createElement("canvas"); off.width = rw; off.height = rh;
		const octx = off.getContext("2d"); const img = octx.createImageData(rw, rh);
		const lamps = Array.from({ length: 3 + Math.floor(rnd() * 4) }, () => {
			const kelvinPresets = [[255, 140, 55], [255, 220, 165], [220, 240, 255], [120, 200, 255], [240, 120, 255]];
			return { x: rw * (0.1 + rnd() * 0.8), y: rh * (0.1 + rnd() * 0.8), col: kelvinPresets[Math.floor(rnd() * kelvinPresets.length)], pow: 0.7 + rnd() * 0.9 };
		});
		const blocks = Array.from({ length: 6 + Math.floor(rnd() * 7) }, () => ({
			x: rw * (0.1 + rnd() * 0.75), y: rh * (0.1 + rnd() * 0.75),
			bw: 10 + rnd() * 26, bh: 8 + rnd() * 24, isGlass: rnd() < 0.48,
			tint: grad.sampleRgb(rnd())
		}));

		for (let y = 0; y < rh; y++) {
			for (let x = 0; x < rw; x++) {
				let rSum = isDark ? 8 : 228, gSum = isDark ? 10 : 230, bSum = isDark ? 14 : 235;
				let insideOpaque = false, glassTint = null;
				for (const bl of blocks) {
					if (x >= bl.x && x <= bl.x + bl.bw && y >= bl.y && y <= bl.y + bl.bh) {
						if (bl.isGlass) glassTint = bl.tint; else insideOpaque = true;
					}
				}
				if (!insideOpaque) {
					for (const lp of lamps) {
						const dx = lp.x - x, dy = lp.y - y, dist = Math.hypot(dx, dy) + 1;
						let trans = 1.0;
						for (let s = 1; s <= 12; s++) {
							const sx = x + (dx * s) / 13, sy = y + (dy * s) / 13;
							for (const bl of blocks) {
								if (sx >= bl.x && sx <= bl.x + bl.bw && sy >= bl.y && sy <= bl.y + bl.bh) {
									trans *= bl.isGlass ? 0.72 : 0.08;
								}
							}
						}
						const att = (lp.pow * 1800) / (dist * dist + 140) * trans;
						rSum += lp.col[0] * att; gSum += lp.col[1] * att; bSum += lp.col[2] * att;
					}
					if (glassTint) { rSum = rSum * 0.65 + glassTint[0] * 0.45; gSum = gSum * 0.65 + glassTint[1] * 0.45; bSum = bSum * 0.65 + glassTint[2] * 0.45; }
				}
				const idx = (y * rw + x) * 4;
				img.data[idx] = Math.min(255, rSum); img.data[idx + 1] = Math.min(255, gSum); img.data[idx + 2] = Math.min(255, bSum); img.data[idx + 3] = 255;
			}
		}
		octx.putImageData(img, 0, 0);
		ctx.imageSmoothingEnabled = true;
		ctx.drawImage(off, 0, 0, w, h);
	} else if (styleKey === "FIRE_SUN") {
		const pw = 480, ph = 340;
		const off = document.createElement("canvas"); off.width = pw; off.height = ph;
		const octx = off.getContext("2d"); const img = octx.createImageData(pw, ph);
		for (let y = 0; y < ph; y++) {
			for (let x = 0; x < pw; x++) {
				const c = fields.sampleArr(fields.cell, (x / pw) * w, (y / ph) * h, w, h);
				const r = fields.sampleArr(fields.ridge, (x / pw) * w, (y / ph) * h, w, h);
				const val = Math.pow(c * 0.55 + r * 0.45, 1.25);
				const [cr, cg, cb] = grad.sampleRgb(val);
				const idx = (y * pw + x) * 4;
				img.data[idx] = cr; img.data[idx + 1] = cg; img.data[idx + 2] = cb; img.data[idx + 3] = Math.round(255 * Math.max(0.35, fillOpacity));
			}
		}
		octx.putImageData(img, 0, 0);
		ctx.drawImage(off, 0, 0, w, h);
	} else if (styleKey === "FIRE_SMOKE") {
		const emitters = Array.from({ length: 42 }, () => ({ x: w * (0.1 + rnd() * 0.8), y: h * (0.2 + rnd() * 0.75) }));
		const skip = Math.max(1, Math.floor(frames / 420));
		ctx.lineWidth = 1.2 + rnd() * 1.4;
		for (let f = 0; f < frames; f += skip) {
			for (let i = 0; i < emitters.length; i++) {
				const e = emitters[i];
				const [cx, cy] = fields.nlib.curl(e.x * fields.freq * 0.25 + fields.ox, e.y * fields.freq * 0.25 + fields.oy);
				const px = e.x, py = e.y;
				e.x += cx * 14; e.y += cy * 14 - 2.3;
				if (e.y < 0 || e.x < 0 || e.x > w) { e.x = w * (0.1 + rnd() * 0.8); e.y = h * 0.96; continue; }
				ctx.strokeStyle = grad.sample((f / frames + i * 0.05) % 1, 0.78);
				ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(e.x, e.y); ctx.stroke();
			}
		}
	} else if (styleKey === "FIRE_MOIRE") {
		const pitch = Math.max(3, Math.floor(7 / gridScale));
		ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(rnd() < 0.75 ? 0 : (rnd() - 0.5) * 0.35);
		const span = Math.hypot(w, h);
		for (let x = -span / 2; x < span / 2; x += pitch) {
			const u = (x + span / 2) / span, nv = fields.nlib.fbm(u * 4 + fields.ox, fields.oy, 2);
			ctx.fillStyle = grad.sample((u * 3 + nv) % 1, fillOpacity);
			ctx.fillRect(x, -span / 2, Math.max(1, Math.floor(pitch * (0.35 + nv * 0.55))), span);
		}
		ctx.restore();
	} else if (styleKey === "AIR_GRAVITY") {
		const bodies = Array.from({ length: 85 + Math.floor(rnd() * 55) }, () => ({
			x: w * (0.08 + rnd() * 0.84), y: h * (0.08 + rnd() * 0.84),
			vx: (rnd() - 0.5) * 1.9, vy: (rnd() - 0.5) * 1.9, m: 0.8 + rnd() * 2.0
		}));
		const insert = (node, b) => {
			if (node.count === 0) { node.body = b; node.mass = b.m; node.cx = b.x; node.cy = b.y; node.count = 1; return; }
			if (!node.nw) {
				const hw = node.w * 0.5, hh = node.h * 0.5;
				node.nw = { x: node.x, y: node.y, w: hw, h: hh, count: 0, mass: 0, cx: 0, cy: 0 };
				node.ne = { x: node.x + hw, y: node.y, w: hw, h: hh, count: 0, mass: 0, cx: 0, cy: 0 };
				node.sw = { x: node.x, y: node.y + hh, w: hw, h: hh, count: 0, mass: 0, cx: 0, cy: 0 };
				node.se = { x: node.x + hw, y: node.y + hh, w: hw, h: hh, count: 0, mass: 0, cx: 0, cy: 0 };
				const old = node.body; node.body = null; if (old && node.w > 8) place(node, old);
			}
			if (node.w > 8) place(node, b);
			const tot = node.mass + b.m;
			node.cx = (node.cx * node.mass + b.x * b.m) / tot; node.cy = (node.cy * node.mass + b.y * b.m) / tot;
			node.mass = tot; node.count++;
		};
		const place = (node, b) => { const mx = node.x + node.w * 0.5, my = node.y + node.h * 0.5; insert(b.x < mx ? (b.y < my ? node.nw : node.sw) : (b.y < my ? node.ne : node.se), b); };
		const force = (node, b, out) => {
			if (!node || node.count === 0 || (node.count === 1 && node.body === b)) return;
			const dx = node.cx - b.x, dy = node.cy - b.y, d2 = dx * dx + dy * dy + 120, d = Math.sqrt(d2);
			if (!node.nw || (node.w / d) < 0.72) { const f = (2.4 * node.mass) / (d2 * d); out[0] += dx * f; out[1] += dy * f; }
			else { force(node.nw, b, out); force(node.ne, b, out); force(node.sw, b, out); force(node.se, b, out); }
		};
		const steps = Math.min(900, Math.max(90, Math.floor(frames * 0.3)));
		let root = null;
		ctx.lineWidth = 1.25;
		for (let f = 0; f < steps; f++) {
			root = { x: 0, y: 0, w, h, count: 0, mass: 0, cx: 0, cy: 0 };
			for (const b of bodies) if (b.x >= 0 && b.x < w && b.y >= 0 && b.y < h) insert(root, b);
			for (const b of bodies) {
				const acc = [0, 0]; force(root, b, acc);
				b.vx = (b.vx + acc[0]) * 0.997; b.vy = (b.vy + acc[1]) * 0.997;
				const px = b.x, py = b.y; b.x += b.vx; b.y += b.vy;
				if (b.x < 0 || b.x > w) b.vx *= -0.8; if (b.y < 0 || b.y > h) b.vy *= -0.8;
				if (f % 3 === 0) {
					ctx.strokeStyle = grad.sample(Math.min(1, Math.hypot(b.vx, b.vy) / 3.5), 0.72);
					ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(b.x, b.y); ctx.stroke();
				}
			}
		}
		const drawQuad = (n, d) => {
			if (!n || n.count === 0) return;
			ctx.strokeStyle = grad.sample(Math.min(1, d / 7), 0.75);
			ctx.lineWidth = Math.max(0.6, 2.0 - d * 0.22);
			ctx.strokeRect(n.x, n.y, n.w, n.h);
			if (n.nw) { drawQuad(n.nw, d + 1); drawQuad(n.ne, d + 1); drawQuad(n.sw, d + 1); drawQuad(n.se, d + 1); }
		};
		drawQuad(root, 0);
		for (const b of bodies) {
			ctx.fillStyle = grad.sample(Math.min(1, Math.hypot(b.vx, b.vy) / 3.5), 1);
			const sz = 2.5 + b.m * 1.4; ctx.fillRect(b.x - sz / 2, b.y - sz / 2, sz, sz);
		}
	} else if (styleKey === "AIR_CLOUDS_GUSTS") {
		const cw = Math.max(36, Math.floor(84 * gridScale)), ch = Math.max(24, Math.floor(58 * gridScale));
		const cellW = w / cw, cellH = h / ch;
		for (let y = 0; y < ch; y++) {
			for (let x = 0; x < cw; x++) {
				const b = fields.nlib.billow(x * 0.06 * gridScale + fields.ox, y * 0.06 * gridScale + fields.oy, 3);
				if (b > 0.35) {
					ctx.fillStyle = grad.sample((b - 0.35) / 0.65, fillOpacity * 0.85);
					ctx.fillRect(x * cellW, y * cellH, cellW + 0.5, cellH + 0.5);
				}
			}
		}
		ctx.lineWidth = 1.1;
		for (let i = 0; i < 36; i++) {
			const x0 = rnd() * w, y0 = rnd() * h, rad = 40 + rnd() * 220, a0 = rnd() * Math.PI * 2;
			ctx.strokeStyle = grad.sample(rnd(), 0.7);
			ctx.beginPath(); ctx.arc(x0, y0, rad, a0, a0 + 0.5 + rnd() * 1.4); ctx.stroke();
		}
	} else if (styleKey === "METAL_TR4NS") {
		const pw = Math.max(140, Math.floor(320 * gridScale)), ph = Math.max(100, Math.floor(220 * gridScale));
		const off = document.createElement("canvas"); off.width = pw; off.height = ph;
		const octx = off.getContext("2d"); const img = octx.createImageData(pw, ph);
		const pitch = 2 + Math.floor(rnd() * 3), cA = grad.sampleRgb(0.04), cB = grad.sampleRgb(0.96), cC = grad.sampleRgb(0.56);
		for (let y = 0; y < ph; y++) {
			for (let x = 0; x < pw; x++) {
				const z = Math.floor((fields.sampleArr(fields.warp, (x / pw) * w, (y / ph) * h, w, h) * 0.65 + fields.sampleArr(fields.ridge, (x / pw) * w, (y / ph) * h, w, h) * 0.35) * 5);
				const c = z === 0 ? cA : (z === 4 ? cB : (z === 1 ? ((y % pitch) < 1 ? cB : cA) : (z === 2 ? (((x + y) % pitch) < 1 ? cB : cA) : ((x % pitch) < 1 ? cC : cA))));
				const idx = (y * pw + x) * 4;
				img.data[idx] = c[0]; img.data[idx + 1] = c[1]; img.data[idx + 2] = c[2]; img.data[idx + 3] = Math.round(255 * Math.max(0.35, fillOpacity));
			}
		}
		octx.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(off, 0, 0, w, h);
	} else if (styleKey === "METAL_DATAMOSH") {
		// Upgraded Datamosh: EGA/CGA Dithered Blocks + Bit-Crush Strips + Hard Pixel-Sorting + Glitch Glyphs
		const DATAMOSH_MODE = Math.floor(rnd() * 3);
		let rects = [[0, 0, w, h]];
		for (let k = 0; k < 5 + Math.floor(rnd() * 4); k++) {
			const next = [];
			for (const [rx, ry, rw, rh] of rects) {
				if (rw < 36 || rh < 20 || rnd() < 0.16) { next.push([rx, ry, rw, rh]); continue; }
				if (rnd() < 0.56) { const sp = Math.floor(rh * (0.18 + rnd() * 0.64)); next.push([rx, ry, rw, sp], [rx, ry + sp, rw, rh - sp]); }
				else { const sp = Math.floor(rw * (0.18 + rnd() * 0.64)); next.push([rx, ry, sp, rh], [rx + sp, ry, rw - sp, rh]); }
			}
			rects = next;
		}
		const pow2 = [2, 4, 8, 16][Math.floor(rnd() * 4)];
		const GLYPH_STRIP = ["2", "^", "#", "/", "\\", "▓", "░", "█"];
		for (const [rx, ry, rw, rh] of rects) {
			ctx.fillStyle = grad.sample(rnd(), 0.7 + rnd() * 0.3);
			ctx.fillRect(rx, ry, rw, rh);
			if (rnd() < 0.65) {
				ctx.fillStyle = grad.sample(rnd(), 0.95);
				const horiz = rnd() < 0.5;
				if (horiz) for (let y = ry; y < ry + rh; y += pow2) ctx.fillRect(rx, y, rw, Math.max(1, pow2 / 2));
				else for (let x = rx; x < rx + rw; x += pow2) ctx.fillRect(x, ry, Math.max(1, pow2 / 2), rh);
			}
			// Retro EGA character corruption blocks inspired by ArtTab glitch strips
			if (DATAMOSH_MODE === 1 && rw > 48 && rh > 24 && rnd() < 0.45) {
				const CH = GLYPH_STRIP[Math.floor(rnd() * GLYPH_STRIP.length)];
				const STEP_SIZE = Math.max(12, Math.floor(18 / gridScale));
				ctx.fillStyle = grad.sample(rnd() < 0.5 ? 0.98 : 0.04, 0.95);
				ctx.font = `900 ${STEP_SIZE}px 'Fira Code', Consolas, monospace`;
				for (let gx = rx + 6; gx < rx + rw - 8; gx += STEP_SIZE) {
					for (let gy = ry + STEP_SIZE; gy < ry + rh - 4; gy += STEP_SIZE) {
						ctx.fillText(CH, gx, gy);
					}
				}
			}
		}
		const sw = 640, sh = 448;
		const pc = document.createElement("canvas"); pc.width = sw; pc.height = sh;
		const pctx = pc.getContext("2d", { willReadFrequently: true }); pctx.drawImage(ctx.canvas, 0, 0, sw, sh);
		const img = pctx.getImageData(0, 0, sw, sh); const d = img.data;
		if (DATAMOSH_MODE === 2) {
			// Vertical pixel-sort smears
			for (let x = 0; x < sw; x++) {
				if (fields.sampleArr(fields.warp, (x / sw) * w, 0, w, h) < 0.42) continue;
				const sy = Math.floor(rnd() * sh * 0.35), ey = Math.min(sh, sy + Math.floor(sh * (0.3 + rnd() * 0.6)));
				const slice = [];
				for (let y = sy; y < ey; y++) { const i = (y * sw + x) * 4; slice.push([d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11, d[i], d[i + 1], d[i + 2], d[i + 3]]); }
				slice.sort((a, b) => a[0] - b[0]);
				for (let k = 0; k < slice.length; k++) { const i = ((sy + k) * sw + x) * 4; d[i] = slice[k][1]; d[i + 1] = slice[k][2]; d[i + 2] = slice[k][3]; d[i + 3] = slice[k][4]; }
			}
		} else {
			for (let y = 0; y < sh; y++) {
				if (fields.sampleArr(fields.warp, 0, (y / sh) * h, w, h) < 0.42) continue;
				const sx = Math.floor(rnd() * sw * 0.4), ex = Math.min(sw, sx + Math.floor(sw * (0.25 + rnd() * 0.55)));
				const slice = [];
				for (let x = sx; x < ex; x++) { const i = (y * sw + x) * 4; slice.push([d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11, d[i], d[i + 1], d[i + 2], d[i + 3]]); }
				slice.sort((a, b) => a[0] - b[0]);
				for (let k = 0; k < slice.length; k++) { const i = (y * sw + sx + k) * 4; d[i] = slice[k][1]; d[i + 1] = slice[k][2]; d[i + 2] = slice[k][3]; d[i + 3] = slice[k][4]; }
			}
		}
		pctx.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(pc, 0, 0, w, h);
	} else if (styleKey === "METAL_NAZCA") {
		const walkers = 20 + Math.floor(rnd() * 35), steps = Math.min(1800, frames);
		ctx.lineWidth = 1.25;
		for (let k = 0; k < walkers; k++) {
			let wx = Math.floor(rnd() * w), wy = Math.floor(rnd() * h);
			ctx.strokeStyle = grad.sample(k / walkers, 0.92);
			ctx.beginPath(); ctx.moveTo(wx, wy);
			for (let s = 0; s < Math.min(160, steps / 4); s++) {
				const dir = Math.floor(rnd() * 4), len = (4 + Math.floor(rnd() * 18)) * (1 / Math.sqrt(gridScale));
				if (dir === 0) wx += len; else if (dir === 1) wx -= len; else if (dir === 2) wy += len; else wy -= len;
				ctx.lineTo(wx, wy);
			}
			ctx.stroke();
		}
		for (let b = 0; b < 5; b++) {
			const bx = w * (0.1 + rnd() * 0.7), by = h * (0.1 + rnd() * 0.7), bw = 40 + rnd() * 140, bh = 40 + rnd() * 140;
			for (let p = 0; p < 350; p++) {
				ctx.fillStyle = grad.sample(rnd(), 0.9);
				ctx.fillRect(bx + rnd() * bw, by + rnd() * bh, 2, 2);
			}
		}
	} else if (styleKey === "METAL_RIPPLE") {
		// Upgraded Gradient Squares: Off-Center Drifting Stacks + Rotated Glass Panes + Glowing Rim Light Arcs
		const RIPPLE_VARIANT = Math.floor(rnd() * 3);
		const cols = Math.floor(18 + 16 * gridScale), bw = w / cols;
		for (let c = 0; c < cols; c++) {
			const g = ctx.createLinearGradient(c * bw, 0, (c + 1) * bw, 0);
			g.addColorStop(0, grad.sample(0.08, fillOpacity * 0.85)); g.addColorStop(0.5, grad.sample(0.95, fillOpacity * 0.85)); g.addColorStop(1, grad.sample(0.08, fillOpacity * 0.85));
			ctx.fillStyle = g; ctx.fillRect(c * bw, 0, bw + 0.5, h);
		}
		if (RIPPLE_VARIANT === 0) {
			// Multiple off-center skewed/rotated concentric square stacks across the whole canvas
			const STACK_COUNT = 2 + Math.floor(rnd() * 4);
			for (let STACK_INDEX = 0; STACK_INDEX < STACK_COUNT; STACK_INDEX++) {
				const CENTER_X = w * (0.14 + rnd() * 0.72);
				const CENTER_Y = h * (0.14 + rnd() * 0.72);
				const MAX_SQUARE_SIZE = Math.min(w, h) * (0.28 + rnd() * 0.58);
				const ASPECT_RATIO = 0.65 + rnd() * 0.75;
				const ROTATION_ANGLE = (rnd() - 0.5) * 0.65;
				const RINGS_COUNT = 4 + Math.floor(rnd() * 8);
				ctx.save();
				ctx.translate(CENTER_X, CENTER_Y);
				ctx.rotate(ROTATION_ANGLE);
				for (let r = RINGS_COUNT; r >= 1; r--) {
					const BOX_WIDTH = (r / RINGS_COUNT) * MAX_SQUARE_SIZE;
					const BOX_HEIGHT = BOX_WIDTH * ASPECT_RATIO;
					const LEFT_X = -BOX_WIDTH * 0.5;
					const TOP_Y = -BOX_HEIGHT * 0.5;
					const SQUARE_GRAD = ctx.createLinearGradient(LEFT_X, TOP_Y, LEFT_X + BOX_WIDTH, TOP_Y + BOX_HEIGHT);
					if (r % 2 === 0) {
						SQUARE_GRAD.addColorStop(0, grad.sample(0.95, 0.94));
						SQUARE_GRAD.addColorStop(1, grad.sample(0.18, 0.94));
					} else {
						SQUARE_GRAD.addColorStop(0, grad.sample(0.18, 0.94));
						SQUARE_GRAD.addColorStop(1, grad.sample(0.95, 0.94));
					}
					ctx.strokeStyle = SQUARE_GRAD;
					ctx.lineWidth = Math.max(4, MAX_SQUARE_SIZE / (RINGS_COUNT * 2.1));
					ctx.strokeRect(LEFT_X, TOP_Y, BOX_WIDTH, BOX_HEIGHT);
				}
				ctx.restore();
			}
		} else if (RIPPLE_VARIANT === 1) {
			// ArtTab Frosted Rim-Lit Overlapping Glass Rectangles (00:03 reference)
			const PANE_COUNT = 4 + Math.floor(rnd() * 6);
			for (let PANE_INDEX = 0; PANE_INDEX < PANE_COUNT; PANE_INDEX++) {
				const PANE_X = w * (0.06 + rnd() * 0.65);
				const PANE_Y = h * (0.06 + rnd() * 0.65);
				const PANE_W = w * (0.18 + rnd() * 0.44);
				const PANE_H = h * (0.18 + rnd() * 0.46);
				const EDGE_COLOR_A = grad.sample(0.88, 0.95);
				const EDGE_COLOR_B = grad.sample(0.32, 0.95);
				ctx.save();
				ctx.shadowColor = EDGE_COLOR_A;
				ctx.shadowBlur = 24;
				const GLASS_GRAD = ctx.createLinearGradient(PANE_X, PANE_Y, PANE_X + PANE_W, PANE_Y + PANE_H);
				GLASS_GRAD.addColorStop(0, grad.sample(0.82, 0.34));
				GLASS_GRAD.addColorStop(0.5, grad.sample(0.45, 0.14));
				GLASS_GRAD.addColorStop(1, grad.sample(0.15, 0.42));
				ctx.fillStyle = GLASS_GRAD;
				ctx.fillRect(PANE_X, PANE_Y, PANE_W, PANE_H);
				const BORDER_GRAD = ctx.createLinearGradient(PANE_X, PANE_Y, PANE_X + PANE_W, PANE_Y + PANE_H);
				BORDER_GRAD.addColorStop(0, EDGE_COLOR_A);
				BORDER_GRAD.addColorStop(1, EDGE_COLOR_B);
				ctx.strokeStyle = BORDER_GRAD;
				ctx.lineWidth = 3.2;
				ctx.strokeRect(PANE_X, PANE_Y, PANE_W, PANE_H);
				ctx.restore();
			}
		} else {
			// ArtTab Glowing Overlapping Semicircle Light Arcs (02:58 reference)
			const ARC_COUNT = 10 + Math.floor(rnd() * 14);
			for (let ARC_INDEX = 0; ARC_INDEX < ARC_COUNT; ARC_INDEX++) {
				const ARC_X = w * (0.12 + rnd() * 0.76);
				const ARC_Y = h * (0.12 + rnd() * 0.76);
				const ARC_RADIUS = Math.min(w, h) * (0.07 + rnd() * 0.18);
				const START_ANGLE = rnd() * Math.PI * 2;
				const COLOR_STOP = rnd();
				ctx.save();
				ctx.shadowColor = grad.sample(COLOR_STOP, 0.95);
				ctx.shadowBlur = 22;
				const ARC_GRAD = ctx.createRadialGradient(ARC_X, ARC_Y, ARC_RADIUS * 0.15, ARC_X, ARC_Y, ARC_RADIUS);
				ARC_GRAD.addColorStop(0, grad.sample(COLOR_STOP, 0.08));
				ARC_GRAD.addColorStop(0.82, grad.sample(COLOR_STOP, 0.48));
				ARC_GRAD.addColorStop(1, grad.sample(Math.min(1, COLOR_STOP + 0.15), 0.95));
				ctx.fillStyle = ARC_GRAD;
				ctx.beginPath();
				ctx.arc(ARC_X, ARC_Y, ARC_RADIUS, START_ANGLE, START_ANGLE + Math.PI);
				ctx.closePath();
				ctx.fill();
				ctx.strokeStyle = grad.sample(0.96, 0.92);
				ctx.lineWidth = 2.4;
				ctx.beginPath();
				ctx.arc(ARC_X, ARC_Y, ARC_RADIUS, START_ANGLE, START_ANGLE + Math.PI);
				ctx.stroke();
				ctx.restore();
			}
		}
	} else if (styleKey === "METAL_EM") {
		const chargeCount = 2 + Math.floor(rnd() * 22);
		const charges = Array.from({ length: chargeCount }, (_, i) => ({
			x: w * (0.08 + rnd() * 0.84), y: h * (0.08 + rnd() * 0.84), q: i % 2 === 0 ? 1 : -1
		}));
		const rays = 6 + Math.floor(rnd() * 18);
		ctx.lineWidth = 1.1 + rnd() * 0.9;
		for (const ch of charges) {
			for (let r = 0; r < rays; r++) {
				const a = (r / rays) * Math.PI * 2;
				let px = ch.x + Math.cos(a) * 8, py = ch.y + Math.sin(a) * 8;
				ctx.strokeStyle = grad.sample(ch.q > 0 ? 0.85 : 0.3, 0.82);
				ctx.beginPath(); ctx.moveTo(px, py);
				for (let st = 0; st < 75; st++) {
					let ex = 0, ey = 0;
					for (const c2 of charges) {
						const dx = px - c2.x, dy = py - c2.y, d2 = dx * dx + dy * dy + 25, inv = (c2.q * ch.q) / (d2 * Math.sqrt(d2));
						ex += dx * inv; ey += dy * inv;
					}
					const mag = Math.hypot(ex, ey) || 1; px += (ex / mag) * 8; py += (ey / mag) * 8;
					ctx.lineTo(px, py); if (px < 0 || px > w || py < 0 || py > h) break;
				}
				ctx.stroke();
			}
			ctx.fillStyle = grad.sample(ch.q > 0 ? 0.95 : 0.2, 1); ctx.fillRect(ch.x - 4, ch.y - 4, 8, 8);
		}
	} else if (styleKey === "EARTH_TERRAIN") {
		const pw = Math.max(48, Math.floor(96 * gridScale)), ph = Math.max(36, Math.floor(68 * gridScale));
		const cw = w / pw, ch = h / ph;
		for (let r = 0; r < ph; r++) {
			for (let c = 0; c < pw; c++) {
				const v = fields.sampleArr(fields.warp, c * cw, r * ch, w, h);
				const contour = Math.abs(((v * 10) % 1) - 0.5) * 2;
				const dith = fields.nlib.bayer(c, r);
				const t = contour < 0.22 ? Math.min(1, v + 0.28) : (v > dith ? v : v * 0.5);
				ctx.fillStyle = grad.sample(t, contour < 0.22 ? 0.96 : fillOpacity);
				ctx.fillRect(c * cw, r * ch, cw + 0.5, ch + 0.5);
			}
		}
	} else if (styleKey === "EARTH_SAND") {
		const sw = Math.max(64, Math.floor(136 * gridScale)), sh = Math.max(44, Math.floor(96 * gridScale));
		const grid = new Float32Array(sw * sh);
		const spots = Array.from({ length: 3 + Math.floor(rnd() * 6) }, () => ({
			x: Math.floor(sw * (0.1 + rnd() * 0.8)), y: Math.floor(sh * (0.1 + rnd() * 0.8)), rad: 10 + rnd() * 28
		}));
		const drops = Math.min(3000, Math.max(600, frames));
		for (let p = 0; p < drops; p++) {
			const hs = spots[p % spots.length];
			let sx = Math.max(1, Math.min(sw - 2, Math.floor(hs.x + (rnd() - 0.5) * hs.rad * 2)));
			let sy = Math.max(1, Math.min(sh - 2, Math.floor(hs.y + (rnd() - 0.5) * hs.rad * 2)));
			for (let st = 0; st < 38; st++) {
				const nx = Math.max(0, Math.min(sw - 1, sx + Math.sign(hs.x - sx || (rnd() < 0.5 ? -1 : 1))));
				const ny = Math.max(0, Math.min(sh - 1, sy + Math.sign(hs.y - sy) + (rnd() < 0.25 ? 1 : 0)));
				if (grid[ny * sw + nx] <= grid[sy * sw + sx] + 0.15) { sx = nx; sy = ny; }
			}
			grid[sy * sw + sx] = Math.min(1, grid[sy * sw + sx] + 0.34);
		}
		const cw = w / sw, ch = h / sh;
		for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (grid[y * sw + x] > 0.04) {
			ctx.fillStyle = grad.sample(grid[y * sw + x], Math.min(1, 0.35 + fillOpacity * 0.65));
			ctx.fillRect(x * cw, y * ch, cw + 0.5, ch + 0.5);
		}
	} else if (styleKey === "EARTH_LTREE") {
		// Variable-Scale L-System (0.15 mini-trees up to full-canvas giant fractals) with fat tapered trunks & branch budget guard
		const SIZE_MODE_ROLL = rnd();
		let TREE_COUNT = 1;
		if (SIZE_MODE_ROLL < 0.32) {
			// Giant background tree mode: 1-2 massive full-screen fractals
			TREE_COUNT = 1 + Math.floor(rnd() * 2);
		} else if (SIZE_MODE_ROLL < 0.68) {
			// Mixed forest mode
			TREE_COUNT = 2 + Math.floor(rnd() * 4);
		} else {
			// Mini 0.15-size cluster mode
			TREE_COUNT = 4 + Math.floor(rnd() * 6);
		}

		for (let TREE_INDEX = 0; TREE_INDEX < TREE_COUNT; TREE_INDEX++) {
			const BRANCH_DNA_COUNT = 2 + Math.floor(rnd() * 3);
			const BRANCH_ANGLES = [];
			const BRANCH_LENGTH_RATIOS = [];
			for (let DNA_INDEX = 0; DNA_INDEX < BRANCH_DNA_COUNT; DNA_INDEX++) {
				BRANCH_ANGLES.push((rnd() - 0.5) * (0.75 + rnd() * 1.55));
				BRANCH_LENGTH_RATIOS.push(0.56 + rnd() * 0.28);
			}

			// Randomize scale per tree from tiny (~0.15 card width) to giant (full canvas coverage)
			const SCALE_ROLL = rnd();
			let BASE_LENGTH = Math.min(w, h) * (0.035 + rnd() * 0.05);
			let MAX_DEPTH = 5 + Math.floor(rnd() * 3);
			if (SIZE_MODE_ROLL < 0.32 || SCALE_ROLL > 0.68) {
				BASE_LENGTH = Math.max(w, h) * (0.24 + rnd() * 0.28);
				MAX_DEPTH = 6 + Math.floor(rnd() * 3);
			} else if (SCALE_ROLL > 0.32) {
				BASE_LENGTH = Math.min(w, h) * (0.10 + rnd() * 0.18);
				MAX_DEPTH = 5 + Math.floor(rnd() * 3);
			}
			if (BRANCH_DNA_COUNT >= 4 && MAX_DEPTH > 7) {
				MAX_DEPTH = 7;
			}

			// Fat trunk at base that tapers organically toward the twig tips
			const TRUNK_BASE_WIDTH = Math.max(2.0, BASE_LENGTH * (0.065 + rnd() * 0.11));
			const CURVE_BIAS = (rnd() - 0.5) * 0.42;
			const HAS_NODE_BURSTS = rnd() < 0.62;

			// Anchor huge trees near edges/bottom pointing inward so the full canopy fills the canvas
			let ROOT_X = w * (0.08 + rnd() * 0.84);
			let ROOT_Y = h * (0.10 + rnd() * 0.80);
			let ROOT_ANGLE = rnd() * Math.PI * 2;
			if (BASE_LENGTH > Math.min(w, h) * 0.22) {
				const EDGE_PICK = Math.floor(rnd() * 4);
				if (EDGE_PICK === 0) {
					ROOT_X = w * (0.15 + rnd() * 0.70);
					ROOT_Y = h * 1.02;
					ROOT_ANGLE = -Math.PI * 0.5 + (rnd() - 0.5) * 0.45;
				} else if (EDGE_PICK === 1) {
					ROOT_X = w * (0.15 + rnd() * 0.70);
					ROOT_Y = -h * 0.02;
					ROOT_ANGLE = Math.PI * 0.5 + (rnd() - 0.5) * 0.45;
				} else if (EDGE_PICK === 2) {
					ROOT_X = -w * 0.02;
					ROOT_Y = h * (0.18 + rnd() * 0.64);
					ROOT_ANGLE = (rnd() - 0.5) * 0.45;
				} else {
					ROOT_X = w * 1.02;
					ROOT_Y = h * (0.18 + rnd() * 0.64);
					ROOT_ANGLE = Math.PI + (rnd() - 0.5) * 0.45;
				}
			}

			let BRANCH_CALLS = 0;
			const MAX_BRANCH_CALLS = 2600;
			ctx.lineCap = "round";

			const growBranch = (START_X, START_Y, SEGMENT_LENGTH, ANGLE, DEPTH) => {
				if (DEPTH <= 0 || SEGMENT_LENGTH < 2.5 || BRANCH_CALLS > MAX_BRANCH_CALLS) return;
				BRANCH_CALLS++;
				const MID_ANGLE = ANGLE + CURVE_BIAS * 0.5;
				const CTRL_X = START_X + Math.cos(MID_ANGLE) * (SEGMENT_LENGTH * 0.65);
				const CTRL_Y = START_Y + Math.sin(MID_ANGLE) * (SEGMENT_LENGTH * 0.65);
				const END_X = START_X + Math.cos(ANGLE) * SEGMENT_LENGTH;
				const END_Y = START_Y + Math.sin(ANGLE) * SEGMENT_LENGTH;
				const PROGRESS = 1 - DEPTH / MAX_DEPTH;
				const TAPER_RATIO = Math.pow(DEPTH / MAX_DEPTH, 1.55);

				ctx.strokeStyle = grad.sample(PROGRESS, 0.94);
				ctx.lineWidth = Math.max(0.8, TRUNK_BASE_WIDTH * TAPER_RATIO);
				ctx.beginPath();
				ctx.moveTo(START_X, START_Y);
				ctx.quadraticCurveTo(CTRL_X, CTRL_Y, END_X, END_Y);
				ctx.stroke();

				if (HAS_NODE_BURSTS && DEPTH <= 2) {
					const NODE_SIZE = Math.max(2.0, TRUNK_BASE_WIDTH * (0.09 + rnd() * 0.22));
					ctx.fillStyle = grad.sample(Math.min(1, PROGRESS + 0.22), 0.88);
					ctx.beginPath();
					ctx.arc(END_X, END_Y, NODE_SIZE, 0, Math.PI * 2);
					ctx.fill();
				}

				for (let CHILD_INDEX = 0; CHILD_INDEX < BRANCH_DNA_COUNT; CHILD_INDEX++) {
					if (DEPTH < MAX_DEPTH - 1 && rnd() < 0.14) continue;
					const CHILD_ANGLE = ANGLE + BRANCH_ANGLES[CHILD_INDEX] + (rnd() - 0.5) * 0.22 + CURVE_BIAS * 0.35;
					const CHILD_LENGTH = SEGMENT_LENGTH * BRANCH_LENGTH_RATIOS[CHILD_INDEX] * (0.85 + rnd() * 0.3);
					growBranch(END_X, END_Y, CHILD_LENGTH, CHILD_ANGLE, DEPTH - 1);
				}
			};
			growBranch(ROOT_X, ROOT_Y, BASE_LENGTH, ROOT_ANGLE, MAX_DEPTH);
		}
	} else if (styleKey === "EARTH_PHYLLOTAXIS") {
		// Upgraded Phyllotaxis: 0.12 micro-rosettes up to extreme zoomed-in macro spirals, 600..5500+ points
		const CLUSTER_COUNT = 1 + Math.floor(rnd() * 4);
		const DIVERGENCE_CANDIDATES = [
			Math.PI * (3 - Math.sqrt(5)),
			(137.508 + (rnd() - 0.5) * 60) * (Math.PI / 180),
			(99.5 + (rnd() - 0.5) * 28) * (Math.PI / 180),
			(222.5 + (rnd() - 0.5) * 30) * (Math.PI / 180),
			(Math.PI * 2) / (3 + Math.floor(rnd() * 9)) + (rnd() - 0.5) * 0.08,
			0.4 + rnd() * 2.5
		];
		for (let CLUSTER_INDEX = 0; CLUSTER_INDEX < CLUSTER_COUNT; CLUSTER_INDEX++) {
			const ORIGIN_X = w * (0.08 + rnd() * 0.84);
			const ORIGIN_Y = h * (0.08 + rnd() * 0.84);
			const DIVERGENCE_ANGLE = DIVERGENCE_CANDIDATES[Math.floor(rnd() * DIVERGENCE_CANDIDATES.length)];
			const ZOOM_ROLL = rnd();
			let TARGET_MAX_RADIUS = Math.min(w, h) * (0.065 + rnd() * 0.09);
			let ZOOM_ELEMENT_MULTIPLIER = 0.55 + rnd() * 0.55;
			if (ZOOM_ROLL > 0.68) {
				// Extreme zoomed-in macro spiral overflowing the entire canvas
				TARGET_MAX_RADIUS = Math.max(w, h) * (0.95 + rnd() * 1.55);
				ZOOM_ELEMENT_MULTIPLIER = 1.8 + rnd() * 2.4;
			} else if (ZOOM_ROLL > 0.28) {
				// Mid-to-large canvas-filling spiral
				TARGET_MAX_RADIUS = Math.min(w, h) * (0.28 + rnd() * 0.62);
				ZOOM_ELEMENT_MULTIPLIER = 0.9 + rnd() * 1.3;
			}
			const POINT_COUNT = 600 + Math.floor(rnd() * 4900);
			const RADIAL_EXPONENT = 0.36 + rnd() * 0.42;
			const SHAPE_TYPE = Math.floor(rnd() * 4);
			const POINT_SIZE_SCALE = (0.6 + rnd() * 1.5) * ZOOM_ELEMENT_MULTIPLIER;
			const ANGLE_TWIST = (rnd() - 0.5) * 0.002;
			const DENOMINATOR = Math.pow(POINT_COUNT, RADIAL_EXPONENT);

			for (let POINT_INDEX = 1; POINT_INDEX < POINT_COUNT; POINT_INDEX++) {
				const RATIO = POINT_INDEX / POINT_COUNT;
				const RADIUS = TARGET_MAX_RADIUS * (Math.pow(POINT_INDEX, RADIAL_EXPONENT) / DENOMINATOR);
				const THETA = POINT_INDEX * DIVERGENCE_ANGLE + POINT_INDEX * ANGLE_TWIST;
				const DRAW_X = ORIGIN_X + Math.cos(THETA) * RADIUS;
				const DRAW_Y = ORIGIN_Y + Math.sin(THETA) * RADIUS;
				if (DRAW_X < -24 || DRAW_X > w + 24 || DRAW_Y < -24 || DRAW_Y > h + 24) continue;
				const ELEMENT_SIZE = (1.6 + RATIO * 7.5) * POINT_SIZE_SCALE;
				ctx.fillStyle = grad.sample((RATIO + CLUSTER_INDEX * 0.25) % 1, 0.88);
				ctx.strokeStyle = ctx.fillStyle;
				if (SHAPE_TYPE === 0) {
					ctx.fillRect(DRAW_X - ELEMENT_SIZE * 0.5, DRAW_Y - ELEMENT_SIZE * 0.5, ELEMENT_SIZE, ELEMENT_SIZE);
				} else if (SHAPE_TYPE === 1) {
					ctx.beginPath();
					ctx.arc(DRAW_X, DRAW_Y, ELEMENT_SIZE * 0.52, 0, Math.PI * 2);
					ctx.fill();
				} else if (SHAPE_TYPE === 2) {
					ctx.lineWidth = Math.max(0.8, ELEMENT_SIZE * 0.24);
					ctx.beginPath();
					ctx.arc(DRAW_X, DRAW_Y, ELEMENT_SIZE * 0.55, 0, Math.PI * 2);
					ctx.stroke();
				} else {
					ctx.save();
					ctx.translate(DRAW_X, DRAW_Y);
					ctx.rotate(THETA);
					ctx.fillRect(-ELEMENT_SIZE * 0.85, -ELEMENT_SIZE * 0.22, ELEMENT_SIZE * 1.7, ELEMENT_SIZE * 0.44);
					ctx.restore();
				}
			}
		}
	} else if (styleKey === "EARTH_LIITH3D") {
		// Fixed Full-Canvas True 3D Voxel Engine (X, Y, Z) with 5 3D Archetypes & Painter's Sorting
		const VOXEL_ARCHETYPE = Math.floor(rnd() * 5);
		const GRID_X = 16 + Math.floor(rnd() * 10);
		const GRID_Y = 16 + Math.floor(rnd() * 10);
		const GRID_Z = 14 + Math.floor(rnd() * 12);
		const TILE_W = (Math.min(w, h) * (0.024 + rnd() * 0.022)) / Math.sqrt(gridScale);
		const TILE_H = TILE_W * 0.52;
		const STEP_Z = TILE_W * (0.65 + rnd() * 0.35);
		const ORIGIN_X = w * (0.28 + rnd() * 0.44);
		const ORIGIN_Y = h * (0.28 + rnd() * 0.36);
		const HELIX_TWIST = 0.22 + rnd() * 0.38;
		const POLY_CENTERS = Array.from({ length: 4 + Math.floor(rnd() * 6) }, () => ({
			cx: rnd() * GRID_X,
			cy: rnd() * GRID_Y,
			cz: rnd() * GRID_Z,
			rad: 2.2 + rnd() * 4.5
		}));

		const VOXELS = [];
		for (let vx = 0; vx < GRID_X; vx++) {
			for (let vy = 0; vy < GRID_Y; vy++) {
				for (let vz = 0; vz < GRID_Z; vz++) {
					let OCCUPIED = false;
					let COLOR_VAL = vz / GRID_Z;
					const NX = vx * 0.24 + fields.ox;
					const NY = vy * 0.24 + fields.oy;
					const NZ = vz * 0.24;

					if (VOXEL_ARCHETYPE === 0) {
						// Floating 3D Voxel Archipelago / Asteroids across full space
						const FIELD_A = fields.nlib.fbm(NX + NZ * 0.7, NY - NZ * 0.5, 3);
						const FIELD_B = fields.nlib.billow(NX - 3.1, NY + NZ * 0.8, 2);
						if (FIELD_A > 0.56 && FIELD_B > 0.32) {
							OCCUPIED = true;
							COLOR_VAL = Math.min(1, FIELD_A * 0.6 + (vz / GRID_Z) * 0.4);
						}
					} else if (VOXEL_ARCHETYPE === 1) {
						// Braided 3D Voxel Double Helix spanning full height
						const CENTER_H = GRID_X * 0.5;
						const CENTER_V = GRID_Y * 0.5;
						const HELIX_R = GRID_X * 0.28;
						const A1 = vz * HELIX_TWIST;
						const A2 = A1 + Math.PI;
						const D1 = Math.hypot(vx - (CENTER_H + Math.cos(A1) * HELIX_R), vy - (CENTER_V + Math.sin(A1) * HELIX_R));
						const D2 = Math.hypot(vx - (CENTER_H + Math.cos(A2) * HELIX_R), vy - (CENTER_V + Math.sin(A2) * HELIX_R));
						if (D1 < 2.2 || D2 < 2.2) {
							OCCUPIED = true;
							if (D1 < 2.2) COLOR_VAL = 0.2 + (vz / GRID_Z) * 0.75;
							else COLOR_VAL = 0.85 - (vz / GRID_Z) * 0.6;
						}
					} else if (VOXEL_ARCHETYPE === 2) {
						// Brutalist Scattered Voxel Monoliths & Skybridges
						const CELL = fields.nlib.worley(vx * 0.22 + fields.ox, vy * 0.22 + fields.oy, true);
						const TOWER_H = Math.floor((1 - CELL.f1) * GRID_Z);
						const IS_BRIDGE = vz >= Math.floor(GRID_Z * 0.55) && vz <= Math.floor(GRID_Z * 0.65) && CELL.edge < 0.16;
						if (vz <= TOWER_H && CELL.f1 < 0.42) {
							OCCUPIED = true;
							COLOR_VAL = vz / GRID_Z;
						} else if (IS_BRIDGE) {
							OCCUPIED = true;
							COLOR_VAL = 0.92;
						}
					} else if (VOXEL_ARCHETYPE === 3) {
						// Hollow 3D Noise Frame / Lattice Cavern
						const N_VAL = fields.nlib.ridge(NX + NZ * 0.6, NY + NZ * 0.6, 2);
						const ON_SHELL = vx === 0 || vx === GRID_X - 1 || vy === 0 || vy === GRID_Y - 1 || vz === 0 || vz === GRID_Z - 1;
						if (N_VAL > 0.62 || (ON_SHELL && N_VAL > 0.36)) {
							OCCUPIED = true;
							COLOR_VAL = N_VAL;
						}
					} else {
						// Shattered 3D Polyhedral Clusters floating across entire canvas
						for (let pi = 0; pi < POLY_CENTERS.length; pi++) {
							const PC = POLY_CENTERS[pi];
							const MANHATTAN_DIST = Math.abs(vx - PC.cx) + Math.abs(vy - PC.cy) + Math.abs(vz - PC.cz);
							if (MANHATTAN_DIST <= PC.rad) {
								OCCUPIED = true;
								COLOR_VAL = (pi / POLY_CENTERS.length) * 0.7 + (vz / GRID_Z) * 0.3;
								break;
							}
						}
					}

					if (OCCUPIED) {
						VOXELS.push({
							vx: vx,
							vy: vy,
							vz: vz,
							depth: vx + vy + vz * 0.01,
							val: Math.max(0.05, Math.min(0.98, COLOR_VAL))
						});
					}
				}
			}
		}

		VOXELS.sort((a, b) => {
			if (a.vx + a.vy !== b.vx + b.vy) return (a.vx + a.vy) - (b.vx + b.vy);
			return a.vz - b.vz;
		});

		ctx.lineWidth = 1.05;
		for (let i = 0; i < VOXELS.length; i++) {
			const V = VOXELS[i];
			const SX = ORIGIN_X + (V.vx - V.vy) * TILE_W;
			const SY = ORIGIN_Y + (V.vx + V.vy) * TILE_H - V.vz * STEP_Z;
			if (SX < -TILE_W * 2 || SX > w + TILE_W * 2 || SY < -STEP_Z * 2 || SY > h + TILE_H * 4) continue;

			const TOP_COL = grad.sample(Math.min(1, V.val + 0.16), 0.98);
			const LEFT_COL = grad.sample(Math.max(0, V.val * 0.48), 0.98);
			const RIGHT_COL = grad.sample(Math.min(1, V.val * 0.78), 0.98);
			const EDGE_COL = grad.sample(0.04, 0.72);
			ctx.strokeStyle = EDGE_COL;

			// Top diamond face
			ctx.fillStyle = TOP_COL;
			ctx.beginPath();
			ctx.moveTo(SX, SY);
			ctx.lineTo(SX + TILE_W, SY + TILE_H);
			ctx.lineTo(SX, SY + TILE_H * 2);
			ctx.lineTo(SX - TILE_W, SY + TILE_H);
			ctx.closePath();
			ctx.fill();
			ctx.stroke();

			// Left face
			ctx.fillStyle = LEFT_COL;
			ctx.beginPath();
			ctx.moveTo(SX - TILE_W, SY + TILE_H);
			ctx.lineTo(SX, SY + TILE_H * 2);
			ctx.lineTo(SX, SY + TILE_H * 2 + STEP_Z);
			ctx.lineTo(SX - TILE_W, SY + TILE_H + STEP_Z);
			ctx.closePath();
			ctx.fill();
			ctx.stroke();

			// Right face
			ctx.fillStyle = RIGHT_COL;
			ctx.beginPath();
			ctx.moveTo(SX + TILE_W, SY + TILE_H);
			ctx.lineTo(SX, SY + TILE_H * 2);
			ctx.lineTo(SX, SY + TILE_H * 2 + STEP_Z);
			ctx.lineTo(SX + TILE_W, SY + TILE_H + STEP_Z);
			ctx.closePath();
			ctx.fill();
			ctx.stroke();
		}
	} else if (styleKey === "WATER_WATERFALL") {
		const cols = Math.max(24, Math.floor(82 * gridScale)), rows = Math.max(8, Math.floor(20 * gridScale));
		const cw = w / cols, ch = h / rows, bw = Math.max(2, cw * 0.54);
		for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
			const v = (Math.sin(c * 0.22 + r * 0.5 + fields.ox) * 0.5 + 0.5) * 0.6 + fields.sampleArr(fields.warp, c * cw, r * ch, w, h) * 0.4;
			if (v > 0.24) { ctx.fillStyle = grad.sample(v, 0.94); ctx.fillRect(c * cw + (cw - bw) / 2, r * ch + ch * (1 - v), bw, ch * v); }
		}
	} else if (styleKey === "WATER_LIFE") {
		const cols = Math.max(24, Math.floor(64 * gridScale)), rows = Math.max(18, Math.floor(44 * gridScale));
		const cw = w / cols, ch = h / rows;
		let grid = Array.from({ length: rows }, () => Array.from({ length: cols }, () => rnd() < 0.30 ? 1 : 0));
		const trail = Array.from({ length: rows }, () => new Float32Array(cols));
		const gens = Math.min(3000, frames);
		for (let g = 0; g < gens; g++) {
			const next = Array.from({ length: rows }, () => new Uint8Array(cols));
			let aliveCount = 0;
			for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
				let n = 0;
				for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (dr || dc) n += grid[(r + dr + rows) % rows][(c + dc + cols) % cols];
				const na = (grid[r][c] === 1 && (n === 2 || n === 3)) || (!grid[r][c] && n === 3);
				if (na) aliveCount++;
				next[r][c] = na ? 1 : 0; trail[r][c] = Math.min(1, trail[r][c] * 0.978 + (na ? 0.22 : 0));
			}
			if (aliveCount < 14 && g % 45 === 0) { const rr = Math.floor(rnd() * rows), cc = Math.floor(rnd() * cols); next[rr][cc] = 1; next[(rr + 1) % rows][(cc + 1) % cols] = 1; }
			grid = next;
		}
		for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
			const t = trail[r][c];
			if (grid[r][c] === 1 || t > 0.04) {
				const v = grid[r][c] === 1 ? 0.98 : Math.min(0.88, t);
				ctx.fillStyle = grad.sample(v, Math.min(1, 0.28 + v * 0.72));
				ctx.fillRect(c * cw, r * ch, cw - 0.5, ch - 0.5);
			}
		}
	} else if (styleKey === "WATER_LINEFIELDS") {
		const step = Math.max(6, Math.floor(11 / Math.sqrt(gridScale)));
		ctx.lineCap = "square";
		for (let y = 0; y < h; y += step) {
			for (let x = 0; x < w; x += step) {
				const v = fields.sampleArr(fields.warp, x, y, w, h);
				const ang = v * Math.PI * 2 + fields.ox * 0.2;
				const len = step * (0.35 + fields.sampleArr(fields.ridge, x, y, w, h) * 0.9);
				ctx.strokeStyle = grad.sample(v > 0.5 ? 0.95 : 0.12, 0.95);
				ctx.lineWidth = Math.max(1, step * (0.18 + v * 0.35));
				ctx.beginPath(); ctx.moveTo(x - Math.cos(ang) * len * 0.5, y - Math.sin(ang) * len * 0.5);
				ctx.lineTo(x + Math.cos(ang) * len * 0.5, y + Math.sin(ang) * len * 0.5); ctx.stroke();
			}
		}
	} else if (styleKey === "WATER_FLUID") {
		const cols = Math.floor(86 * gridScale), rows = Math.floor(60 * gridScale), cw = w / cols, ch = h / rows;
		const srcs = Array.from({ length: 3 }, () => [rnd() * w, rnd() * h, 0.025 + rnd() * 0.04]);
		for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
			let sum = 0; for (const [sx, sy, f] of srcs) sum += Math.sin(Math.hypot(c * cw - sx, r * ch - sy) * f + fields.ox);
			ctx.fillStyle = grad.sample((sum / srcs.length) * 0.5 + 0.5, fillOpacity * 0.88);
			ctx.fillRect(c * cw, r * ch, cw + 0.5, ch + 0.5);
		}
	} else if (styleKey === "HALFTONE_MATRIX") {
		const fullLib = getMeasuredUnicodeLib();
		const useDotMatrix = rnd() < 0.25;
		const start = Math.floor(rnd() * Math.max(1, fullLib.length - 160));
		const ramp = fullLib.slice(start, Math.min(fullLib.length, start + 60 + Math.floor(rnd() * 220)));
		const cellH = Math.max(10, Math.floor(14 / Math.sqrt(gridScale))), cellW = Math.round(cellH * 0.86);
		const cols = Math.floor(w / cellW), rows = Math.floor(h / cellH);
		const thresh = rnd() * 0.28;
		ctx.font = `bold ${cellH - 1}px 'Fira Code', Consolas, monospace`;
		ctx.textAlign = "center"; ctx.textBaseline = "middle";
		for (let r = 0; r < rows; r++) {
			for (let c = 0; c < cols; c++) {
				const sx = (c + 0.5) * cellW, sy = (r + 0.5) * cellH;
				const d = fields.sampleArr(fields.warp, sx, sy, w, h) * 0.65 + fields.sampleArr(fields.cell, sx, sy, w, h) * 0.35;
				if (d < thresh) continue;
				const norm = (d - thresh) / Math.max(0.01, 1 - thresh);
				ctx.fillStyle = grad.sample(norm, 0.88);
				if (useDotMatrix) {
					ctx.beginPath(); ctx.arc(sx, sy, Math.max(1, (cellW * 0.46) * norm), 0, Math.PI * 2); ctx.fill();
				} else {
					const ch = ramp[Math.min(ramp.length - 1, Math.floor(norm * ramp.length))];
					if (ch && ch !== " ") ctx.fillText(ch, sx, sy);
				}
			}
		}
	} else if (styleKey === "TREEMAP_MICROPATTERNS") {
		// ArtTab Recursive Mondrian Subdivision + Vivid Micro-Pattern Fills + Optional Melted Warp Tear
		let BOXES = [[0, 0, w, h]];
		const SPLIT_PASSES = 5 + Math.floor(rnd() * 4);
		for (let pass = 0; pass < SPLIT_PASSES; pass++) {
			const NEXT_BOXES = [];
			for (const [bx, by, bw, bh] of BOXES) {
				if (bw < 34 || bh < 34 || rnd() < 0.22) {
					NEXT_BOXES.push([bx, by, bw, bh]);
					continue;
				}
				if (bw > bh * (0.7 + rnd() * 0.6)) {
					const SPLIT_X = Math.floor(bw * (0.25 + rnd() * 0.5));
					NEXT_BOXES.push([bx, by, SPLIT_X, bh], [bx + SPLIT_X, by, bw - SPLIT_X, bh]);
				} else {
					const SPLIT_Y = Math.floor(bh * (0.25 + rnd() * 0.5));
					NEXT_BOXES.push([bx, by, bw, SPLIT_Y], [bx, by + SPLIT_Y, bw, bh - SPLIT_Y]);
				}
			}
			BOXES = NEXT_BOXES;
		}
		for (let i = 0; i < BOXES.length; i++) {
			const [bx, by, bw, bh] = BOXES[i];
			const PATTERN_KIND = Math.floor(rnd() * 5);
			const COLOR_A = grad.sample(rnd(), 0.94);
			const COLOR_B = grad.sample(rnd(), 0.94);
			ctx.save();
			ctx.beginPath();
			ctx.rect(bx, by, bw, bh);
			ctx.clip();
			ctx.fillStyle = COLOR_A;
			ctx.fillRect(bx, by, bw, bh);
			ctx.fillStyle = COLOR_B;
			if (PATTERN_KIND === 0) {
				// Checkerboard micro-pattern
				const SZ = 6 + Math.floor(rnd() * 10);
				for (let py = by; py < by + bh; py += SZ) {
					for (let px = bx; px < bx + bw; px += SZ) {
						if ((Math.floor((px - bx) / SZ) + Math.floor((py - by) / SZ)) % 2 === 0) ctx.fillRect(px, py, SZ, SZ);
					}
				}
			} else if (PATTERN_KIND === 1) {
				// Diagonal stripe hatch
				const PITCH = 5 + Math.floor(rnd() * 8);
				ctx.strokeStyle = COLOR_B;
				ctx.lineWidth = Math.max(1.5, PITCH * 0.42);
				for (let d = -bh; d < bw + bh; d += PITCH) {
					ctx.beginPath();
					ctx.moveTo(bx + d, by);
					ctx.lineTo(bx + d - bh, by + bh);
					ctx.stroke();
				}
			} else if (PATTERN_KIND === 2) {
				// Halftone dot array
				const STEP = 8 + Math.floor(rnd() * 8);
				for (let py = by + STEP * 0.5; py < by + bh; py += STEP) {
					for (let px = bx + STEP * 0.5; px < bx + bw; px += STEP) {
						ctx.beginPath();
						ctx.arc(px, py, STEP * 0.28, 0, Math.PI * 2);
						ctx.fill();
					}
				}
			} else if (PATTERN_KIND === 3) {
				// LED Domino / Horizontal Bar Signal
				const BAR_H = Math.max(4, Math.floor(bh * 0.25));
				const BAR_W = Math.max(8, Math.floor(bw * (0.45 + rnd() * 0.35)));
				ctx.fillRect(bx + (bw - BAR_W) * 0.5, by + (bh - BAR_H) * 0.5, BAR_W, BAR_H);
			}
			ctx.strokeStyle = grad.sample(0.02, 0.9);
			ctx.lineWidth = 2;
			ctx.strokeRect(bx, by, bw, bh);
			ctx.restore();
		}
		// Optional melted portal warp tear (inspired by ArtTab 01:57)
		if (rnd() < 0.55) {
			const TEAR_X = w * (0.18 + rnd() * 0.64);
			const TEAR_Y = h * (0.18 + rnd() * 0.64);
			const TEAR_R = Math.min(w, h) * (0.12 + rnd() * 0.2);
			ctx.save();
			ctx.beginPath();
			ctx.arc(TEAR_X, TEAR_Y, TEAR_R, 0, Math.PI * 2);
			ctx.clip();
			const RINGS = 12 + Math.floor(rnd() * 14);
			for (let r = RINGS; r >= 1; r--) {
				ctx.fillStyle = grad.sample((r / RINGS + rnd() * 0.15) % 1, 0.92);
				ctx.beginPath();
				ctx.arc(TEAR_X + Math.sin(r) * 10, TEAR_Y + Math.cos(r) * 10, (r / RINGS) * TEAR_R, 0, Math.PI * 2);
				ctx.fill();
			}
			ctx.restore();
		}
	} else if (styleKey === "BAUHAUS_PILLS") {
		// ArtTab Bold Bauhaus Stacked Capsules, Semicircles & Primary Color Columns (01:26)
		const COLUMN_COUNT = 5 + Math.floor(rnd() * 9);
		const COL_W = w / COLUMN_COUNT;
		const GAP = Math.max(3, COL_W * 0.08);
		for (let c = 0; c < COLUMN_COUNT; c++) {
			let curY = 8;
			const COL_X = c * COL_W + GAP * 0.5;
			const ITEM_W = COL_W - GAP;
			while (curY < h - 12) {
				const ITEM_H = Math.min(h - curY - 6, Math.max(ITEM_W * 0.5, (0.4 + rnd() * 2.2) * ITEM_W));
				const SHAPE_KIND = Math.floor(rnd() * 4);
				ctx.fillStyle = grad.sample(rnd(), 0.95);
				if (SHAPE_KIND === 0) {
					// Rounded capsule pill
					const RAD = Math.min(ITEM_W, ITEM_H) * 0.48;
					ctx.beginPath();
					if (ctx.roundRect) {
						ctx.roundRect(COL_X, curY, ITEM_W, ITEM_H, RAD);
					} else {
						ctx.rect(COL_X, curY, ITEM_W, ITEM_H);
					}
					ctx.fill();
				} else if (SHAPE_KIND === 1) {
					// Arch / Semicircle block
					ctx.beginPath();
					ctx.arc(COL_X + ITEM_W * 0.5, curY + ITEM_H, ITEM_W * 0.5, Math.PI, 0);
					ctx.closePath();
					ctx.fill();
				} else if (SHAPE_KIND === 2) {
					// Crisp geometric block with contrasting inner circle
					ctx.fillRect(COL_X, curY, ITEM_W, ITEM_H);
					ctx.fillStyle = grad.sample(rnd(), 0.95);
					ctx.beginPath();
					ctx.arc(COL_X + ITEM_W * 0.5, curY + ITEM_H * 0.5, Math.min(ITEM_W, ITEM_H) * 0.28, 0, Math.PI * 2);
					ctx.fill();
				} else {
					// Striped divider bars
					const BARS = 3 + Math.floor(rnd() * 4);
					const STEP_H = ITEM_H / BARS;
					for (let b = 0; b < BARS; b++) {
						if (b % 2 === 0) ctx.fillRect(COL_X, curY + b * STEP_H, ITEM_W, STEP_H * 0.72);
					}
				}
				curY += ITEM_H + GAP;
			}
		}
	} else if (styleKey === "OPART_CHECKER_WARP") {
		// ArtTab Vasarely Kinetic Wave-Warped Optical Checkerboard (03:35)
		const FREQ_X = (6 + Math.floor(rnd() * 14)) / w;
		const FREQ_Y = (6 + Math.floor(rnd() * 14)) / h;
		const WARP_STRENGTH = 0.45 + rnd() * 1.45;
		const CENTER_X = w * (0.25 + rnd() * 0.5);
		const CENTER_Y = h * (0.25 + rnd() * 0.5);
		const RES_W = 560;
		const RES_H = 400;
		const OFF = document.createElement("canvas");
		OFF.width = RES_W;
		OFF.height = RES_H;
		const OCTX = OFF.getContext("2d");
		const IMG = OCTX.createImageData(RES_W, RES_H);
		const COL_LIGHT = grad.sampleRgb(0.95);
		const COL_DARK = grad.sampleRgb(0.05);
		const COL_ACC = grad.sampleRgb(0.55);
		const USE_TRI_TONE = rnd() < 0.4;

		for (let py = 0; py < RES_H; py++) {
			for (let px = 0; px < RES_W; px++) {
				const WX = (px / RES_W) * w;
				const WY = (py / RES_H) * h;
				const DIST = Math.hypot(WX - CENTER_X, WY - CENTER_Y) / Math.min(w, h);
				const WAVE = Math.sin(DIST * 14 + fields.ox) * WARP_STRENGTH;
				const N_OFFSET = (fields.sampleArr(fields.warp, WX, WY, w, h) - 0.5) * 1.8;
				const GX = Math.floor(WX * FREQ_X + WAVE + N_OFFSET);
				const GY = Math.floor(WY * FREQ_Y - WAVE + N_OFFSET);
				const PARITY = Math.abs(GX + GY) % 2;
				let RGB = PARITY === 0 ? COL_LIGHT : COL_DARK;
				if (USE_TRI_TONE && DIST < 0.34 && PARITY === 0) RGB = COL_ACC;
				const IDX = (py * RES_W + px) * 4;
				IMG.data[IDX] = RGB[0];
				IMG.data[IDX + 1] = RGB[1];
				IMG.data[IDX + 2] = RGB[2];
				IMG.data[IDX + 3] = 255;
			}
		}
		OCTX.putImageData(IMG, 0, 0);
		ctx.imageSmoothingEnabled = false;
		ctx.drawImage(OFF, 0, 0, w, h);
	} else if (styleKey === "MOIRE_ORBITALS") {
		// ArtTab Cross-Hatch Moiré Interference Planes & Hatched Orbital Ribbons (01:05, 01:35)
		const PLANE_COUNT = 2 + Math.floor(rnd() * 4);
		const SPAN = Math.hypot(w, h);
		for (let p = 0; p < PLANE_COUNT; p++) {
			const PITCH = 5 + Math.floor(rnd() * 10);
			const ANGLE = (p / PLANE_COUNT) * Math.PI + (rnd() - 0.5) * 0.45;
			ctx.save();
			ctx.translate(w * (0.3 + rnd() * 0.4), h * (0.3 + rnd() * 0.4));
			ctx.rotate(ANGLE);
			ctx.strokeStyle = grad.sample(p / PLANE_COUNT, 0.72);
			ctx.lineWidth = Math.max(1.5, PITCH * 0.38);
			for (let x = -SPAN; x < SPAN; x += PITCH) {
				ctx.beginPath();
				ctx.moveTo(x, -SPAN);
				ctx.lineTo(x, SPAN);
				ctx.stroke();
			}
			ctx.restore();
		}
		const RING_COUNT = 3 + Math.floor(rnd() * 6);
		const ORBIT_X = w * (0.25 + rnd() * 0.5);
		const ORBIT_Y = h * (0.25 + rnd() * 0.5);
		for (let r = 0; r < RING_COUNT; r++) {
			const RAD = Math.min(w, h) * (0.12 + r * 0.085);
			const THICK = 14 + rnd() * 24;
			ctx.save();
			ctx.strokeStyle = grad.sample(rnd(), 0.88);
			ctx.lineWidth = THICK;
			ctx.setLineDash([4 + Math.floor(rnd() * 8), 4 + Math.floor(rnd() * 6)]);
			ctx.beginPath();
			ctx.arc(ORBIT_X, ORBIT_Y, RAD, rnd() * Math.PI, rnd() * Math.PI + Math.PI * (1.1 + rnd() * 0.9));
			ctx.stroke();
			ctx.restore();
		}
	} else if (styleKey === "WARPED_MANTRA_TYPE") {
		// ArtTab Domain-Warped Liquid Typography using the actual Checklist Task Text (00:32)
		const RAW_MANTRA = String(options.taskText || "STAMP SEALED // EXECUTED").replace(/\[\[[^\]]*\]\]/g, "").trim().toUpperCase();
		const MANTRA = RAW_MANTRA.length > 0 ? `${RAW_MANTRA} // ` : "CONTRACT SEALED // ";
		const FONT_SIZE = 18 + Math.floor(rnd() * 20);
		const SRC_CANVAS = document.createElement("canvas");
		SRC_CANVAS.width = w;
		SRC_CANVAS.height = h;
		const SCTX = SRC_CANVAS.getContext("2d");
		SCTX.fillStyle = grad.sample(0.05, 1);
		SCTX.fillRect(0, 0, w, h);
		SCTX.fillStyle = grad.sample(0.95, 1);
		SCTX.font = `900 ${FONT_SIZE}px 'Fira Code', Consolas, monospace`;
		SCTX.textBaseline = "top";
		let REPEATED = "";
		while (SCTX.measureText(REPEATED).width < w * 1.4) REPEATED += MANTRA;
		let rowIdx = 0;
		for (let y = 0; y < h; y += FONT_SIZE * 1.08) {
			SCTX.fillStyle = rowIdx % 2 === 0 ? grad.sample(0.95, 1) : grad.sample(0.62, 1);
			SCTX.fillText(REPEATED, -((rowIdx * 42) % 240), y);
			rowIdx++;
		}
		// Slice-warp by scalar warp field horizontally and vertically
		const SLICE_H = 4;
		const AMP = 22 + rnd() * 58;
		for (let y = 0; y < h; y += SLICE_H) {
			const W_VAL = fields.sampleArr(fields.warp, w * 0.5, y, w, h) - 0.5;
			const SHIFT_X = Math.sin((y / h) * Math.PI * 4 + fields.ox) * AMP + W_VAL * AMP * 1.6;
			ctx.drawImage(SRC_CANVAS, 0, y, w, SLICE_H, SHIFT_X, y, w, SLICE_H);
		}
	} else if (styleKey === "SPIRO_MESH") {
		// ArtTab Luminous Wireframe Sacred-Geometry Lotus & Spirograph Curves (03:19)
		const LAYER_COUNT = 2 + Math.floor(rnd() * 4);
		for (let l = 0; l < LAYER_COUNT; l++) {
			const CX = w * (0.2 + rnd() * 0.6);
			const CY = h * (0.2 + rnd() * 0.6);
			const BIG_R = Math.min(w, h) * (0.16 + rnd() * 0.34);
			const SMALL_R = BIG_R * (0.18 + rnd() * 0.55);
			const PEN_D = BIG_R * (0.25 + rnd() * 0.72);
			const PETALS = 3 + Math.floor(rnd() * 14);
			const STEPS = 680;
			ctx.lineWidth = 0.9 + rnd() * 1.2;
			ctx.strokeStyle = grad.sample(l / LAYER_COUNT, 0.85);
			ctx.beginPath();
			for (let s = 0; s <= STEPS; s++) {
				const T = (s / STEPS) * Math.PI * 2 * PETALS;
				const RATIO = (BIG_R - SMALL_R) / SMALL_R;
				const PX = CX + (BIG_R - SMALL_R) * Math.cos(T) + PEN_D * Math.cos(RATIO * T);
				const PY = CY + (BIG_R - SMALL_R) * Math.sin(T) - PEN_D * Math.sin(RATIO * T);
				if (s === 0) ctx.moveTo(PX, PY);
				else ctx.lineTo(PX, PY);
			}
			ctx.stroke();
		}
	} else if (styleKey === "BOKEH_CONSTELLATION") {
		// ArtTab Luminous Concentric Bokeh Rings & Connected Particle Constellation Webs (00:00, 03:30)
		const NODES = [];
		const RING_MODE = rnd() < 0.5;
		if (RING_MODE) {
			const CX = w * (0.25 + rnd() * 0.5);
			const CY = h * (0.25 + rnd() * 0.5);
			const RING_TOTAL = 8 + Math.floor(rnd() * 10);
			const MAX_RAD = Math.min(w, h) * (0.35 + rnd() * 0.45);
			for (let r = 1; r <= RING_TOTAL; r++) {
				const RAD = (r / RING_TOTAL) * MAX_RAD;
				const DOTS = 14 + r * 6;
				for (let d = 0; d < DOTS; d++) {
					const ANG = (d / DOTS) * Math.PI * 2 + r * 0.25;
					NODES.push({ x: CX + Math.cos(ANG) * RAD, y: CY + Math.sin(ANG) * RAD, t: r / RING_TOTAL });
				}
			}
		} else {
			const NODE_COUNT = 65 + Math.floor(rnd() * 85);
			for (let i = 0; i < NODE_COUNT; i++) {
				NODES.push({ x: rnd() * w, y: rnd() * h, t: rnd() });
			}
			// Connect nearby nodes with soft glowing beams
			const MAX_DIST = Math.min(w, h) * 0.22;
			ctx.lineWidth = 1.1;
			for (let i = 0; i < NODES.length; i++) {
				for (let j = i + 1; j < NODES.length; j++) {
					const DIST = Math.hypot(NODES[i].x - NODES[j].x, NODES[i].y - NODES[j].y);
					if (DIST < MAX_DIST) {
						ctx.strokeStyle = grad.sample(NODES[i].t, (1 - DIST / MAX_DIST) * 0.55);
						ctx.beginPath();
						ctx.moveTo(NODES[i].x, NODES[i].y);
						ctx.lineTo(NODES[j].x, NODES[j].y);
						ctx.stroke();
					}
				}
			}
		}
		for (let i = 0; i < NODES.length; i++) {
			const N = NODES[i];
			const R = 3 + rnd() * 16;
			const G = ctx.createRadialGradient(N.x, N.y, 0, N.x, N.y, R);
			G.addColorStop(0, grad.sample(N.t, 0.96));
			G.addColorStop(0.45, grad.sample(N.t, 0.42));
			G.addColorStop(1, grad.sample(N.t, 0));
			ctx.fillStyle = G;
			ctx.beginPath();
			ctx.arc(N.x, N.y, R, 0, Math.PI * 2);
			ctx.fill();
		}
	} else if (styleKey === "PIXEL_DRIP_CURTAIN") {
		// ArtTab Pixel-Sorted Vertical Waterfall Curtains & Color Slit Dripping (03:38)
		const BAND_COUNT = 60 + Math.floor(rnd() * 100);
		const BAND_W = w / BAND_COUNT;
		for (let b = 0; b < BAND_COUNT; b++) {
			const U = b / BAND_COUNT;
			const FIELD_H = fields.sampleArr(fields.ridge, U * w, h * 0.5, w, h);
			const DROP_TOP = h * (0.04 + rnd() * 0.35);
			const DROP_LEN = h * (0.25 + FIELD_H * 0.72);
			const COL_VAL = (U * 2.2 + FIELD_H) % 1;
			const DRIP_GRAD = ctx.createLinearGradient(0, DROP_TOP, 0, DROP_TOP + DROP_LEN);
			DRIP_GRAD.addColorStop(0, grad.sample(COL_VAL, 0.96));
			DRIP_GRAD.addColorStop(0.75, grad.sample((COL_VAL + 0.35) % 1, 0.85));
			DRIP_GRAD.addColorStop(1, grad.sample((COL_VAL + 0.5) % 1, 0.05));
			ctx.fillStyle = DRIP_GRAD;
			ctx.fillRect(b * BAND_W, DROP_TOP, BAND_W + 0.5, DROP_LEN);
		}
	} else if (styleKey === "ASCII_SYMMETRY_TOTEM") {
		// ArtTab Pure-ASCII Symmetrical Cybernetic Totems & Block-Character Curtains (02:22, 02:33)
		const TOTEM_GLYPHS = ["█", "▓", "▒", "░", "╬", "║", "═", "╔", "╗", "╚", "╝", "▲", "▼", "◆", "●", "×", "+"];
		const CELL = Math.max(11, Math.floor(16 / Math.sqrt(gridScale)));
		const COLS = Math.floor(w / CELL);
		const ROWS = Math.floor(h / CELL);
		const HALF_COLS = Math.ceil(COLS * 0.5);
		ctx.font = `900 ${CELL}px 'Fira Code', Consolas, monospace`;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		for (let r = 0; r < ROWS; r++) {
			for (let c = 0; c < HALF_COLS; c++) {
				const VAL = fields.sampleArr(fields.cell, c * CELL, r * CELL, w, h) * 0.6 + fields.sampleArr(fields.warp, c * CELL, r * CELL, w, h) * 0.4;
				if (VAL < 0.36) continue;
				const CH = TOTEM_GLYPHS[Math.min(TOTEM_GLYPHS.length - 1, Math.floor(VAL * TOTEM_GLYPHS.length))];
				ctx.fillStyle = grad.sample(VAL, 0.92);
				const LX = (c + 0.5) * CELL;
				const RX = (COLS - 1 - c + 0.5) * CELL;
				const CY = (r + 0.5) * CELL;
				ctx.fillText(CH, LX, CY);
				if (COLS - 1 - c !== c) ctx.fillText(CH, RX, CY);
			}
		}
	} else if (styleKey === "COSMIC_PLANETARY_FIELD") {
		// Dedicated Starfield + Ringed Planetary Disk / Eclipse Corona
		const STAR_COUNT = 120 + Math.floor(rnd() * 240);
		for (let s = 0; s < STAR_COUNT; s++) {
			const SX = rnd() * w;
			const SY = rnd() * h;
			const SR = 0.6 + rnd() * 2.2;
			ctx.fillStyle = grad.sample(0.7 + rnd() * 0.3, 0.35 + rnd() * 0.65);
			ctx.beginPath();
			ctx.arc(SX, SY, SR, 0, Math.PI * 2);
			ctx.fill();
		}
		const PLANET_X = w * (0.18 + rnd() * 0.64);
		const PLANET_Y = h * (0.18 + rnd() * 0.64);
		const PLANET_R = Math.min(w, h) * (0.13 + rnd() * 0.24);
		const HAS_RINGS = rnd() < 0.72;
		const RING_TILT = (rnd() - 0.5) * 0.8;

		// Atmospheric corona glow
		const CORONA = ctx.createRadialGradient(PLANET_X, PLANET_Y, PLANET_R * 0.7, PLANET_X, PLANET_Y, PLANET_R * 1.9);
		CORONA.addColorStop(0, grad.sample(0.85, 0.55));
		CORONA.addColorStop(1, grad.sample(0.25, 0));
		ctx.fillStyle = CORONA;
		ctx.beginPath();
		ctx.arc(PLANET_X, PLANET_Y, PLANET_R * 1.9, 0, Math.PI * 2);
		ctx.fill();

		// Planet body
		const BODY_GRAD = ctx.createLinearGradient(PLANET_X - PLANET_R, PLANET_Y - PLANET_R, PLANET_X + PLANET_R, PLANET_Y + PLANET_R);
		BODY_GRAD.addColorStop(0, grad.sample(0.95, 0.98));
		BODY_GRAD.addColorStop(0.55, grad.sample(0.45, 0.98));
		BODY_GRAD.addColorStop(1, grad.sample(0.05, 0.98));
		ctx.fillStyle = BODY_GRAD;
		ctx.beginPath();
		ctx.arc(PLANET_X, PLANET_Y, PLANET_R, 0, Math.PI * 2);
		ctx.fill();

		if (HAS_RINGS) {
			ctx.save();
			ctx.translate(PLANET_X, PLANET_Y);
			ctx.rotate(RING_TILT);
			const RING_BANDS = 4 + Math.floor(rnd() * 6);
			for (let rb = 0; rb < RING_BANDS; rb++) {
				ctx.strokeStyle = grad.sample(0.35 + (rb / RING_BANDS) * 0.6, 0.78);
				ctx.lineWidth = 2 + rnd() * 5;
				ctx.beginPath();
				ctx.ellipse(0, 0, PLANET_R * (1.45 + rb * 0.16), PLANET_R * (0.28 + rb * 0.04), 0, 0, Math.PI * 2);
				ctx.stroke();
			}
			ctx.restore();
		}
	}
}

function hashStrCompat(s) { return computeSeedHash(s); }

// Converts any rendered style canvas into a true B&W luminance-to-alpha mask (hard cutoff or soft ramp)
function convertCanvasLuminanceToAlphaMask(sourceCanvas, hardCutoff, invertMask) {
	const W = sourceCanvas.width;
	const H = sourceCanvas.height;
	const MASK_CTX = sourceCanvas.getContext("2d", { willReadFrequently: true });
	const IMG = MASK_CTX.getImageData(0, 0, W, H);
	const DATA = IMG.data;
	for (let i = 0; i < DATA.length; i += 4) {
		const ALPHA_NORM = DATA[i + 3] / 255;
		const LUM = ((0.299 * DATA[i] + 0.587 * DATA[i + 1] + 0.114 * DATA[i + 2]) / 255) * ALPHA_NORM;
		let MASK_VAL = LUM;
		if (hardCutoff) {
			if (LUM > 0.44) MASK_VAL = 1;
			else MASK_VAL = 0;
		}
		if (invertMask) MASK_VAL = 1 - MASK_VAL;
		DATA[i] = 255;
		DATA[i + 1] = 255;
		DATA[i + 2] = 255;
		DATA[i + 3] = Math.round(Math.max(0, Math.min(1, MASK_VAL)) * 255);
	}
	MASK_CTX.putImageData(IMG, 0, 0);
}

// Applies subtle or vivid elemental surface overlays tied to the card's Master Element
function drawElementalSurfaceOverlay(ctx, width, height, elementName, seed, fields, grad) {
	const rnd = createPrng(seed ^ hashStrCompat(`OVERLAY_${elementName}`));
	ctx.save();
	if (elementName === "FIRE") {
		// Ember sparks + scorched vignette
		const VIGNETTE = ctx.createRadialGradient(width * 0.5, height * 0.5, Math.min(width, height) * 0.28, width * 0.5, height * 0.5, Math.max(width, height) * 0.78);
		VIGNETTE.addColorStop(0, "rgba(0,0,0,0)");
		VIGNETTE.addColorStop(1, "rgba(18,4,0,0.48)");
		ctx.fillStyle = VIGNETTE;
		ctx.fillRect(0, 0, width, height);
		const EMBER_COUNT = 55 + Math.floor(rnd() * 65);
		for (let i = 0; i < EMBER_COUNT; i++) {
			const EX = rnd() * width;
			const EY = rnd() * height;
			const ER = 1.5 + rnd() * 6.5;
			ctx.fillStyle = grad.sample(0.75 + rnd() * 0.25, 0.4 + rnd() * 0.55);
			ctx.beginPath();
			ctx.arc(EX, EY, ER, 0, Math.PI * 2);
			ctx.fill();
		}
	} else if (elementName === "WATER") {
		// Water droplets & rain streaks
		const DROP_COUNT = 26 + Math.floor(rnd() * 44);
		for (let i = 0; i < DROP_COUNT; i++) {
			const DX = rnd() * width;
			const DY = rnd() * height;
			const DR = 4 + rnd() * 16;
			ctx.strokeStyle = grad.sample(0.85, 0.42);
			ctx.lineWidth = 1.6;
			ctx.beginPath();
			ctx.arc(DX, DY, DR, 0, Math.PI * 2);
			ctx.stroke();
			ctx.fillStyle = "rgba(255,255,255,0.32)";
			ctx.beginPath();
			ctx.arc(DX - DR * 0.3, DY - DR * 0.3, DR * 0.22, 0, Math.PI * 2);
			ctx.fill();
		}
	} else if (elementName === "EARTH" || elementName === "WOOD") {
		// Grit, sediment speckles & organic hairline cracks
		const GRIT_COUNT = 240 + Math.floor(rnd() * 260);
		for (let i = 0; i < GRIT_COUNT; i++) {
			ctx.fillStyle = grad.sample(rnd() < 0.5 ? 0.1 : 0.85, 0.28 + rnd() * 0.35);
			ctx.fillRect(rnd() * width, rnd() * height, 1.5 + rnd() * 3.5, 1.5 + rnd() * 3.5);
		}
		ctx.strokeStyle = grad.sample(0.15, 0.42);
		ctx.lineWidth = 1.2;
		for (let c = 0; c < 6; c++) {
			let cx = rnd() * width;
			let cy = rnd() * height;
			ctx.beginPath();
			ctx.moveTo(cx, cy);
			for (let s = 0; s < 9; s++) {
				cx += (rnd() - 0.5) * 44;
				cy += (rnd() - 0.5) * 44;
				ctx.lineTo(cx, cy);
			}
			ctx.stroke();
		}
	} else if (elementName === "WIND") {
		// Dusty floating motes & faint diagonal air scratches
		ctx.strokeStyle = grad.sample(0.92, 0.24);
		ctx.lineWidth = 1.0;
		for (let s = 0; s < 28; s++) {
			const SX = rnd() * width;
			const SY = rnd() * height;
			const SL = 30 + rnd() * 140;
			ctx.beginPath();
			ctx.moveTo(SX, SY);
			ctx.lineTo(SX + SL, SY - SL * (0.1 + rnd() * 0.25));
			ctx.stroke();
		}
	} else if (elementName === "ELECTRICITY" || elementName === "METAL") {
		// Crackling lightning arcs & horizontal scanline glitches
		const ARC_COUNT = 3 + Math.floor(rnd() * 5);
		for (let a = 0; a < ARC_COUNT; a++) {
			let ax = rnd() * width;
			let ay = rnd() * height;
			ctx.strokeStyle = grad.sample(0.95, 0.62);
			ctx.lineWidth = 1.6;
			ctx.beginPath();
			ctx.moveTo(ax, ay);
			for (let seg = 0; seg < 12; seg++) {
				ax += (rnd() - 0.5) * 70;
				ay += (rnd() - 0.5) * 70;
				ctx.lineTo(ax, ay);
			}
			ctx.stroke();
		}
		for (let gl = 0; gl < 14; gl++) {
			ctx.fillStyle = grad.sample(rnd(), 0.3);
			ctx.fillRect(rnd() * width * 0.5, rnd() * height, width * (0.1 + rnd() * 0.4), 2 + rnd() * 4);
		}
	} else if (elementName === "COSMIC") {
		// Twinkling starlight cross-flares
		for (let st = 0; st < 24; st++) {
			const SX = rnd() * width;
			const SY = rnd() * height;
			const SL = 6 + rnd() * 16;
			ctx.strokeStyle = grad.sample(0.95, 0.65);
			ctx.lineWidth = 1.2;
			ctx.beginPath();
			ctx.moveTo(SX - SL, SY);
			ctx.lineTo(SX + SL, SY);
			ctx.moveTo(SX, SY - SL);
			ctx.lineTo(SX, SY + SL);
			ctx.stroke();
		}
	}
	ctx.restore();
}

function renderBackgroundArtwork(width, height, seedHash, theme, options = {}) {
	const canvas = document.createElement("canvas");
	canvas.width = width; canvas.height = height;
	const ctx = canvas.getContext("2d", { willReadFrequently: true });
	const rnd = createPrng(seedHash ^ 0x27D4EB2D);
	const isDark = theme.IS_DARK_THEME;
	const grad = buildMultiStopGradient(seedHash, isDark, theme);
	const fields = computeScalarFields(480, 340, seedHash);

	ctx.fillStyle = theme.PAPER_BACKGROUND;
	ctx.fillRect(0, 0, width, height);

	if (SETTINGS.HYPER_VIVID) {
		const ADD_STARFIELD_UNDERLAY = theme.MASTER_ELEMENT === "COSMIC" ? rnd() < 0.72 : rnd() < 0.28;
		if (ADD_STARFIELD_UNDERLAY) {
			drawVfxStyleLayer(ctx, width, height, "COSMIC_PLANETARY_FIELD", seedHash ^ 0x11447799, fields, grad, isDark, {
				frames: options.maxFrames,
				taskText: options.taskText
			});
		}
	}

	const pool = SETTINGS.HYPER_VIVID
		? [...SEEDS.STAMP_ART_COMPONENTS.ART_STYLES]
		: (rnd() < 0.62 ? [...SEEDS.STAMP_ART_COMPONENTS.CALM_ART_STYLES] : [...SEEDS.STAMP_ART_COMPONENTS.ART_STYLES]);
	for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }

	const roll = rnd();
	let layerCount = 1;
	const mix = getVisualMixProfile(seedHash);

	if (mix.MODE === "HYPER_VIVID") {
		const ADD_STARFIELD_UNDERLAY = theme.MASTER_ELEMENT === "COSMIC" ? rnd() < 0.72 : rnd() < 0.28;
		if (ADD_STARFIELD_UNDERLAY) {
			drawVfxStyleLayer(ctx, width, height, "COSMIC_PLANETARY_FIELD", seedHash ^ 0x11447799, fields, grad, isDark, {
				frames: options.maxFrames,
				taskText: options.taskText
			});
		}
	}

	const shuffleCopy = (arr) => {
		const copy = [...arr];
		for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
		return copy;
	};

	const calmPool = shuffleCopy(SEEDS.STAMP_ART_COMPONENTS.CALM_ART_STYLES);
	const hyperPool = shuffleCopy(SEEDS.STAMP_ART_COMPONENTS.ART_STYLES);
	const mixedHyperPool = shuffleCopy(
		SEEDS.STAMP_ART_COMPONENTS.ART_STYLES.filter((s) => s !== "OPART_CHECKER_WARP" && s !== "FIRE_MOIRE")
	);

	let chosen = [];
	if (mix.BG_STYLE === "CALM") {
		chosen = [rnd() < 0.7 ? calmPool[0] : hyperPool[0]];
	} else if (mix.BG_STYLE === "HYBRID") {
		const calmBase = calmPool.find((s) => s !== "CALM_SOLID_PAPER") || calmPool[0];
		chosen = [calmBase, mixedHyperPool[0]];
	} else if (mix.MODE === "MIXED") {
		const count = rnd() < 0.55 ? 1 : 2;
		chosen = mixedHyperPool.slice(0, count);
	} else {
		const roll = rnd();
		let layerCount = 1;
		if (roll > 0.99) layerCount = 7;
		else if (roll > 0.94) layerCount = 6;
		else if (roll > 0.85) layerCount = 5;
		else if (roll > 0.75) layerCount = 4;
		else if (roll > 0.65) layerCount = 3;
		else if (roll > 0.38) layerCount = 2;
		chosen = hyperPool.slice(0, layerCount);
		if (options.forceIncludeHalftone && !chosen.includes("HALFTONE_MATRIX")) chosen.push("HALFTONE_MATRIX");
	}

	for (let i = 0; i < chosen.length; i++) {
		const lc = document.createElement("canvas"); lc.width = width; lc.height = height;
		const lctx = lc.getContext("2d");
		const forceCalmLayer = mix.BG_STYLE === "CALM" || (mix.BG_STYLE === "HYBRID" && i === 0);
		drawVfxStyleLayer(lctx, width, height, chosen[i], seedHash + i * 7919, fields, grad, isDark, {
			frames: options.maxFrames,
			taskText: options.taskText,
			forceCalm: forceCalmLayer
		});

		if (mix.MODE === "HYPER_VIVID" && i > 0 && rnd() < 0.42) {
			const maskC = document.createElement("canvas"); maskC.width = width; maskC.height = height;
			const mctx = maskC.getContext("2d");
			const maskStyle = SEEDS.STAMP_ART_COMPONENTS.ART_STYLES[Math.floor(rnd() * SEEDS.STAMP_ART_COMPONENTS.ART_STYLES.length)];
			const maskGrad = buildMultiStopGradient(seedHash ^ (i * 19937), true);
			drawVfxStyleLayer(mctx, width, height, maskStyle, seedHash ^ (i * 31337), fields, maskGrad, true, {
				frames: options.maxFrames,
				taskText: options.taskText
			});
			const USE_HARD_CUTOFF = rnd() < 0.65;
			const INVERT_MASK = rnd() < 0.5;
			convertCanvasLuminanceToAlphaMask(maskC, USE_HARD_CUTOFF, INVERT_MASK);
			lctx.globalCompositeOperation = "destination-in";
			lctx.drawImage(maskC, 0, 0);
			lctx.globalCompositeOperation = "source-over";
		}

		let BLEND_MODE = "source-over";
		let LAYER_ALPHA = 1.0;
		if (mix.USE_HARSH_BLENDS && i > 0) {
			const BLEND_ROLL = rnd();
			if (BLEND_ROLL < 0.45) BLEND_MODE = "source-over";
			else if (BLEND_ROLL < 0.68) BLEND_MODE = "difference";
			else if (BLEND_ROLL < 0.85) BLEND_MODE = "hard-light";
			else BLEND_MODE = "exclusion";
		} else if (mix.MODE === "MIXED" && i > 0) {
			BLEND_MODE = rnd() < 0.55 ? "source-over" : "soft-light";
			LAYER_ALPHA = 0.58 + rnd() * 0.24;
		}

		ctx.save();
		ctx.globalAlpha = LAYER_ALPHA;
		ctx.globalCompositeOperation = BLEND_MODE;
		ctx.drawImage(lc, 0, 0);
		ctx.restore();
	}

	if (mix.MODE === "HYPER_VIVID" && theme.MASTER_ELEMENT) {
		drawElementalSurfaceOverlay(ctx, width, height, theme.MASTER_ELEMENT, seedHash, fields, grad);
	}

	if (mix.MODE === "HYPER_VIVID" && options.imageLuminance?.data) {
		const fullLib = getMeasuredUnicodeLib();
		const cw = 12, ch = 14, cols = Math.floor(width / cw), rows = Math.floor(height / ch);
		ctx.save(); ctx.font = "bold 12px 'Fira Code', Consolas, monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
		for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
			const ic = Math.min(options.imageLuminance.cols - 1, Math.floor((c / cols) * options.imageLuminance.cols));
			const ir = Math.min(options.imageLuminance.rows - 1, Math.floor((r / rows) * options.imageLuminance.rows));
			const lum = options.imageLuminance.data[ir * options.imageLuminance.cols + ic];
			const val = isDark ? lum : 1 - lum;
			if (val < 0.25) continue;
			const glyph = fullLib[Math.min(fullLib.length - 1, Math.floor(val * fullLib.length))];
			if (glyph && glyph !== " ") { ctx.fillStyle = grad.sample(val, 0.36); ctx.fillText(glyph, (c + 0.5) * cw, (r + 0.5) * ch); }
		}
		ctx.restore();
	}

	return { canvas, layerCount: chosen.length, activeStyles: chosen };
}

// ============================================================================
// MODULAR DSP AUDIO ENGINE (KARPLUS-STRONG, SVF, BITCRUSHER, SCHROEDER REVERB)
// ============================================================================

function encodeWavBytes(samples, sampleRate = 44100) {
	const len = samples.length * 2, buf = new ArrayBuffer(44 + len), v = new DataView(buf);
	const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
	w(0, "RIFF"); v.setUint32(4, 36 + len, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true);
	v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate * 2, true);
	v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, len, true);
	for (let i = 0; i < samples.length; i++) v.setInt16(44 + i * 2, Math.floor(Math.max(-1, Math.min(1, samples[i])) * 32767), true);
	return new Uint8Array(buf);
}

function buildModularAudioTrack(seedHash, sourceText, targetStemCount = 3, durationSec = 2.85, sampleRate = 44100, masterElement = null) {
	const rnd = createPrng(seedHash ^ 0x7F4A7C15);
	const stemPool = [...SEEDS.STAMP_ART_COMPONENTS.ELEMENTAL_STEMS];
	for (let i = stemPool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [stemPool[i], stemPool[j]] = [stemPool[j], stemPool[i]]; }
	const activeStems = stemPool.slice(0, Math.max(1, Math.min(stemPool.length, targetStemCount)));
	if (masterElement && stemPool.includes(masterElement) && !activeStems.includes(masterElement)) {
		activeStems[0] = masterElement;
	}
	const has = (k) => activeStems.includes(k);

	const rootHz = 95 + rnd() * 115;
	const scales = [
		[1, 9/8, 5/4, 4/3, 3/2, 5/3, 15/8, 2, 9/4],
		[1, 6/5, 4/3, 3/2, 9/5, 2, 12/5],
		[1, Math.pow(3, 2/13), Math.pow(3, 4/13), Math.pow(3, 6/13), Math.pow(3, 9/13), 3],
		[1, 16/15, 5/4, 4/3, 3/2, 8/5, 15/8, 2]
	];
	const scale = scales[Math.floor(rnd() * scales.length)];
	const txt = (sourceText || "STAMP").trim(), stepCount = 16, stepDur = (durationSec - 0.35) / stepCount;
	const EUCLID_HITS = 5 + Math.floor(rnd() * 7);
	const steps = Array.from({ length: stepCount }, (_, s) => {
		const code = txt.charCodeAt((s * 3 + Math.floor(rnd() * 4)) % txt.length);
		const EUCLID_GATE = ((s * EUCLID_HITS) % stepCount) < EUCLID_HITS;
		return { freq: rootHz * scale[(code + s) % scale.length], gate: EUCLID_GATE || ((code + Math.floor(rnd() * 5)) % 4) !== 0, code };
	});

	const total = Math.floor(sampleRate * durationSec), out = new Float32Array(total);
	const ksBuf = new Float32Array(1024);
	let ksIdx = 0, ksPeriod = Math.max(32, Math.floor(sampleRate / rootHz)), lastStep = -1;
	const audioMix = getVisualMixProfile(seedHash);
	const crushHold = has("ELECTRICITY") ? (audioMix.AUDIO_STYLE === "HYPER" ? (1 + Math.floor(rnd() * 5)) : (audioMix.AUDIO_STYLE === "MIXED" ? 2 : 1)) : 1;
	let heldSample = 0, brown = 0, lp = 0, bp = 0, boomPhase = 0;
	const d1 = Math.floor(sampleRate * 0.113), d2 = Math.floor(sampleRate * 0.179);

	for (let i = 0; i < total; i++) {
		const t = i / sampleRate;
		let mix = 0;

		if (t < 0.3) {
			const fBoom = 145 * Math.pow(34 / 145, t / 0.3);
			boomPhase += (2 * Math.PI * fBoom) / sampleRate;
			mix += (Math.sin(boomPhase) * 0.72 + Math.sin(boomPhase * 2.02) * 0.2) * Math.exp(-t * 9.5) * 0.5;
		}
		const white = rnd() * 2 - 1;
		brown = (brown + 0.04 * white) / 1.04;

		if (t >= 0.05) {
			const seqT = t - 0.05, sIdx = Math.min(stepCount - 1, Math.floor(seqT / stepDur)), locT = seqT - sIdx * stepDur, st = steps[sIdx];
			if (sIdx !== lastStep && st.gate && (has("WOOD") || has("EARTH"))) {
				lastStep = sIdx;
				ksPeriod = Math.max(24, Math.min(1000, Math.floor(sampleRate / st.freq)));
				for (let k = 0; k < ksPeriod; k++) ksBuf[k] = (rnd() * 2 - 1) * 0.65;
			}
			if (has("WOOD") || has("EARTH")) {
				const cur = ksBuf[ksIdx % ksPeriod], nxt = ksBuf[(ksIdx + 1) % ksPeriod];
				const filtered = (cur + nxt) * 0.496;
				ksBuf[ksIdx % ksPeriod] = filtered; ksIdx++;
				mix += filtered * (has("WOOD") ? 0.55 : 0.35);
			}
			if (has("WIND")) {
				const kf = Math.min(0.4, (2 * Math.PI * (380 + 680 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 0.65 * t)))) / sampleRate);
				lp += kf * bp; bp += kf * (brown * 1.8 - lp - 0.36 * bp);
				mix += bp * Math.sin(Math.PI * Math.min(1, t / durationSec)) * 0.34;
			}
			if (has("FIRE")) {
				if (rnd() < 0.0025) mix += white * 0.55;
				mix += Math.tanh(brown * 3.0) * 0.14 * Math.exp(-locT * 4.5);
			}
			if (has("COSMIC")) {
				// Shimmering crystalline fifths/octaves + slow orbital sub-drift
				const SHIMMER_MOD = Math.sin(2 * Math.PI * 3.2 * t) * 1.4;
				const SHIMMER = Math.sin(2 * Math.PI * (st.freq * 3) * t + SHIMMER_MOD) * 0.15 + Math.sin(2 * Math.PI * (st.freq * 4) * t) * 0.10;
				mix += SHIMMER * Math.exp(-locT * 3.6);
				mix += Math.sin(2 * Math.PI * (rootHz * 0.75) * t + Math.sin(2 * Math.PI * 0.4 * t) * 0.8) * 0.14;
			}
			if (st.gate) {
				if (has("EARTH")) mix += Math.sin(2 * Math.PI * (rootHz * 0.5) * t) * Math.exp(-locT * 3.2) * 0.25;
				if (has("WATER") && (sIdx % 2 === 0)) mix += Math.sin(2 * Math.PI * (st.freq * (1.8 + 1.5 * Math.exp(-locT * 18))) * t) * Math.exp(-locT * 11) * 0.25;
				if (has("METAL")) {
					const mod = Math.sin(2 * Math.PI * st.freq * 1.4142 * t) * 4.4 * Math.exp(-locT * 8);
					mix += Math.sin(2 * Math.PI * st.freq * 2 * t + mod) * Math.exp(-locT * 4.2) * 0.24;
				}
				if (has("ELECTRICITY")) {
					if (audioMix.AUDIO_STYLE === "HYPER") {
						const sq = Math.sin(2 * Math.PI * st.freq * 2 * t) + 0.5 * Math.sin(2 * Math.PI * st.freq * 6 * t);
						mix += Math.tanh(sq * 2.4) * Math.exp(-locT * 9) * 0.18;
					} else {
						mix += Math.sin(2 * Math.PI * st.freq * 2 * t) * Math.exp(-locT * 7) * (audioMix.AUDIO_STYLE === "MIXED" ? 0.17 : 0.13);
					}
				}
			}
		}

		if (crushHold > 1) { if (i % crushHold === 0) heldSample = Math.round(mix * 24) / 24; mix = mix * 0.65 + heldSample * 0.35; }
		if (i >= d1) mix += out[i - d1] * 0.20;
		if (i >= d2) mix += out[i - d2] * 0.16;
		out[i] = Math.tanh(mix * 0.88);
	}
	return { samples: out, wavBytes: encodeWavBytes(out, sampleRate), activeStems };
}

function playCharacterMicroPulse(audioCtx, masterGain, seedHash, lineText) {
	if (!audioCtx || audioCtx.state === "closed" || !lineText) return;
	const dur = 0.11, sr = audioCtx.sampleRate, len = Math.floor(sr * dur);
	const buf = audioCtx.createBuffer(1, len, sr), ch = buf.getChannelData(0);
	const lHash = computeSeedHash(`${seedHash}|${lineText}`), rnd = createPrng(lHash), chars = Math.min(6, lineText.length);
	let brown = 0;
	for (let i = 0; i < len; i++) {
		const t = i / sr, code = lineText.charCodeAt(Math.floor((Math.floor((i / len) * chars) / chars) * lineText.length));
		const f = 210 + ((code * 41 + (lHash & 0xFF)) % 620), env = Math.exp(-((t % (dur / chars)) * 42));
		brown = (brown + 0.05 * (rnd() * 2 - 1)) / 1.05;
		ch[i] = Math.tanh((brown * 0.18 + (Math.sin(2 * Math.PI * f * t) + 0.4 * Math.sin(2 * Math.PI * f * 2.01 * t)) * 0.24) * env * 1.1);
	}
	const src = audioCtx.createBufferSource(); src.buffer = buf; src.connect(masterGain); src.start();
}

// ============================================================================
// WRAPPED MULTI-LINE STAMPS (NOISE DISTRESSED + ELEMENTAL) & FULL-SIZE VIDEO
// ============================================================================

function wrapStampText(ctx, text, maxW, maxLines = 3, startSize = 102, minSize = 36) {
	let fontSize = startSize;
	const words = String(text || "").trim().split(/\s+/);
	while (fontSize >= minSize) {
		ctx.font = `900 ${fontSize}px 'Fira Code', Consolas, monospace`;
		const lines = []; let cur = "", overflow = false;
		for (const w of words) {
			if (ctx.measureText(w).width > maxW) { overflow = true; break; }
			const cand = cur ? `${cur} ${w}` : w;
			if (ctx.measureText(cand).width <= maxW) cur = cand;
			else { if (cur) lines.push(cur); cur = w; }
		}
		if (cur) lines.push(cur);
		if (!overflow && lines.length <= maxLines) return { lines, fontSize, lineHeight: Math.round(fontSize * 1.14) };
		fontSize -= 2;
	}
	ctx.font = `900 ${minSize}px 'Fira Code', Consolas, monospace`;
	const lines = []; let cur = "";
	for (const w of words) { const c = cur ? `${cur} ${w}` : w; if (ctx.measureText(c).width <= maxW) cur = c; else { if (cur) lines.push(cur); cur = w; } }
	if (cur) lines.push(cur);
	return { lines, fontSize: minSize, lineHeight: Math.round(minSize * 1.14) };
}

async function buildCalmStampImages(payload, theme, nextRnd) {
	const shapes = SEEDS.STAMP_ART_COMPONENTS.CALM_STAMP_SHAPES;
	const phrases = SEEDS.STAMP_ART_COMPONENTS.CALM_STAMP_PHRASES;
	const shapeStyle = shapes[Math.floor(nextRnd() * shapes.length)];
	const phrase = phrases[Math.floor(nextRnd() * phrases.length)];
	const hue = typeof theme.ACCENT_HUE === "number" ? theme.ACCENT_HUE : Math.floor(nextRnd() * 360);
	const stampColor = shapeStyle === "GOLD_STAR_STICKER"
		? (theme.IS_DARK_THEME ? "hsl(44, 82%, 64%)" : "hsl(38, 86%, 44%)")
		: `hsl(${hue}, ${theme.IS_DARK_THEME ? 58 : 62}%, ${theme.IS_DARK_THEME ? 68 : 38}%)`;
	const softFill = shapeStyle === "GOLD_STAR_STICKER"
		? (theme.IS_DARK_THEME ? "hsla(44, 78%, 55%, 0.22)" : "hsla(45, 92%, 62%, 0.26)")
		: `hsla(${hue}, 55%, ${theme.IS_DARK_THEME ? 60 : 52}%, 0.16)`;

	const size = 680, half = size * 0.5;
	const canvas = document.createElement("canvas");
	canvas.width = size; canvas.height = size;
	const ctx = canvas.getContext("2d");
	const angleDeg = Math.floor(-11 + nextRnd() * 22);

	ctx.save();
	ctx.translate(half, half);
	ctx.rotate((angleDeg * Math.PI) / 180);
	ctx.strokeStyle = stampColor;
	ctx.fillStyle = softFill;
	ctx.lineCap = "round";
	ctx.lineJoin = "round";

	if (shapeStyle === "GOLD_STAR_STICKER") {
		ctx.lineWidth = 14;
		ctx.beginPath();
		for (let k = 0; k < 10; k++) {
			const a = (k * Math.PI) / 5 - Math.PI / 2;
			const r = k % 2 === 0 ? 250 : 112;
			if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
			else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
		}
		ctx.closePath(); ctx.fill(); ctx.stroke();
	} else if (shapeStyle === "SMILEY_RUBBER_STAMP") {
		ctx.lineWidth = 14;
		ctx.beginPath(); ctx.arc(0, 0, 232, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
		ctx.lineWidth = 6;
		ctx.beginPath(); ctx.arc(0, 0, 204, 0, Math.PI * 2); ctx.stroke();
		ctx.fillStyle = stampColor;
		ctx.beginPath(); ctx.arc(-52, -72, 16, 0, Math.PI * 2); ctx.arc(52, -72, 16, 0, Math.PI * 2); ctx.fill();
		ctx.lineWidth = 12;
		ctx.beginPath(); ctx.arc(0, -56, 68, 0.22 * Math.PI, 0.78 * Math.PI); ctx.stroke();
	} else if (shapeStyle === "CHECKMARK_SEAL") {
		ctx.lineWidth = 14;
		ctx.beginPath(); ctx.arc(0, 0, 224, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
		ctx.lineWidth = 18;
		ctx.beginPath(); ctx.moveTo(-64, -52); ctx.lineTo(-14, 2); ctx.lineTo(74, -92); ctx.stroke();
	} else if (shapeStyle === "SIMPLE_RIBBON_BADGE") {
		ctx.lineWidth = 12;
		ctx.beginPath();
		for (let k = 0; k < 24; k++) {
			const a = (k * Math.PI) / 12;
			const r = k % 2 === 0 ? 236 : 206;
			if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
			else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
		}
		ctx.closePath(); ctx.fill(); ctx.stroke();
		ctx.lineWidth = 6;
		ctx.beginPath(); ctx.arc(0, 0, 174, 0, Math.PI * 2); ctx.stroke();
	} else {
		ctx.lineWidth = 14;
		ctx.beginPath();
		if (ctx.roundRect) ctx.roundRect(-248, -124, 496, 248, 28); else ctx.rect(-248, -124, 496, 248);
		ctx.fill(); ctx.stroke();
		ctx.lineWidth = 5;
		ctx.beginPath();
		if (ctx.roundRect) ctx.roundRect(-224, -100, 448, 200, 18); else ctx.rect(-224, -100, 448, 200);
		ctx.stroke();
	}

	ctx.fillStyle = stampColor;
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	const textY = (shapeStyle === "SMILEY_RUBBER_STAMP" || shapeStyle === "CHECKMARK_SEAL") ? 88 : 0;
	const wrapped = wrapStampText(ctx, phrase, shapeStyle === "CLEAN_OFFICE_STAMP" ? 390 : 280, 2, 62, 34);
	ctx.font = `900 ${wrapped.fontSize}px 'Fira Code', Consolas, monospace`;
	for (let i = 0; i < wrapped.lines.length; i++) {
		ctx.fillText(wrapped.lines[i], 0, textY + (i - (wrapped.lines.length - 1) / 2) * wrapped.lineHeight);
	}
	ctx.restore();

	const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
	if (!blob) return [];
	return [{
		PNG_BYTES: new Uint8Array(await blob.arrayBuffer()),
		OFFSET_X_PERCENT: 68 + nextRnd() * 14,
		OFFSET_Y_PERCENT: 26 + nextRnd() * 20,
		COLOR: stampColor,
		SHAPE_STYLE: shapeStyle,
		SIZE_SCALE: 0.84 + nextRnd() * 0.14
	}];
}

async function buildWordStampImages(payload, theme, nextRnd, datetimeStr) {
	const mix = getVisualMixProfile(payload.SEED_HASH);
	if (mix.STAMP_STYLE === "CALM") {
		return buildCalmStampImages(payload, theme, nextRnd);
	}
	const cleanTask = payload.TASK_TEXT.replace(/\[\[[^\]]*\]\]/g, "").replace(/\s+/g, " ").trim();
	const unit = `${payload.CHECKLIST_HEADING} • ${cleanTask} • #${payload.SEED_HASH} • ${datetimeStr} • `;
	let ringText = unit; while (ringText.length < 56) ringText += unit; ringText = ringText.slice(0, 74);

	// Allow stamps to scatter anywhere across the card (edge clamp of 30px is enforced at draw time)
	const TARGET_STAMP_COUNT = Math.max(1, Math.min(100, payload.STAMP_COUNT || 3));
	const STAMP_CANVAS_SIZE = TARGET_STAMP_COUNT > 16 ? 460 : 920;
	const BORDER_PADDING_PERCENT = 20 + nextRnd() * 10;
	const USABLE_SPAN_PERCENT = Math.max(40, 100 - BORDER_PADDING_PERCENT * 2);
	const SCALE_FACTOR = STAMP_CANVAS_SIZE / 920;
	const HALF_CANVAS = STAMP_CANVAS_SIZE * 0.5;
	const ALL_WORD_POOL = [
		...SEEDS.STAMP_PHRASE_LIST.OPENERS,
		...SEEDS.STAMP_PHRASE_LIST.SUBJECTS,
		...SEEDS.STAMP_PHRASE_LIST.ENDINGS
	];

	const shapes = SEEDS.STAMP_ART_COMPONENTS.STAMP_SHAPES, results = [];
	const NOISE_LIB = createNoiseLibrary(payload.SEED_HASH ^ 0x99331177);
	const STAMP_ELEMENT = theme.STAMP_ELEMENT || theme.MASTER_ELEMENT || "FIRE";

	for (let sIdx = 0; sIdx < TARGET_STAMP_COUNT; sIdx++) {
		let centerWord = "";
		if (sIdx < payload.SLOT_OUTCOME.length) {
			centerWord = payload.SLOT_OUTCOME[sIdx];
		} else {
			centerWord = ALL_WORD_POOL[Math.floor(nextRnd() * ALL_WORD_POOL.length)];
		}

		let stampHue = Math.floor(nextRnd() * 360);
		if (sIdx === 0 && typeof theme.ACCENT_HUE === "number" && nextRnd() < 0.65) {
			stampHue = (theme.ACCENT_HUE + Math.floor((nextRnd() - 0.5) * 40) + 360) % 360;
		}
		const STAMP_SAT = 74 + Math.floor(nextRnd() * 26);
		let STAMP_LIT = 26 + Math.floor(nextRnd() * 20);
		if (theme.IS_DARK_THEME) {
			STAMP_LIT = 54 + Math.floor(nextRnd() * 22);
		}
		const stampColor = `hsl(${stampHue}, ${STAMP_SAT}%, ${STAMP_LIT}%)`;
		const angleDeg = Math.floor(-28 + nextRnd() * 56), starAngle = nextRnd() * Math.PI * 2;
		const shapeStyle = shapes[Math.floor(nextRnd() * shapes.length)];

		// Scatter anywhere across 2%-98% with 1.5x wider size variation (from small accent seals to huge stamps)
		const offsetX = 2 + nextRnd() * 96;
		const offsetY = 2 + nextRnd() * 96;
		let sizeScale = 0.55 + nextRnd() * 1.20;
		if (TARGET_STAMP_COUNT > 8) {
			sizeScale = 0.38 + nextRnd() * 0.98;
		}

		const canvas = document.createElement("canvas");
		canvas.width = STAMP_CANVAS_SIZE;
		canvas.height = STAMP_CANVAS_SIZE;
		const ctx = canvas.getContext("2d", { willReadFrequently: true });
		let maxTextW = 400;
		if (shapeStyle === "RECTANGLE_SEAL") maxTextW = 490;
		else if (shapeStyle === "TRIANGLE_SIGIL") maxTextW = 340;
		const wrappedCenter = wrapStampText(ctx, centerWord, maxTextW, 3, 102, 38);
		const wrappedTier = wrapStampText(ctx, payload.RARITY_TIER, maxTextW - 20, 2, 38, 22);

		const layers = [0, 1].map(() => {
			const lh = (stampHue + Math.floor(nextRnd() * 220)) % 360;
			let ll = Math.floor(24 + nextRnd() * 22);
			if (theme.IS_DARK_THEME) ll = Math.floor(50 + nextRnd() * 26);
			return { ox: Math.floor(-4 + nextRnd() * 8), oy: Math.floor(-4 + nextRnd() * 8), sc: 0.985 + nextRnd() * 0.03, rot: (nextRnd() - 0.5) * 0.028, col: `hsla(${lh}, 86%, ${ll}%, 0.46)`, alphaMul: 0.65 };
		});
		layers.push({ ox: 0, oy: 0, sc: 1, rot: 0, col: stampColor, alphaMul: 1 });

		for (const layer of layers) {
			ctx.save();
			ctx.translate(HALF_CANVAS + layer.ox * SCALE_FACTOR, HALF_CANVAS + layer.oy * SCALE_FACTOR);
			ctx.rotate((angleDeg * Math.PI) / 180 + layer.rot);
			ctx.scale(layer.sc * SCALE_FACTOR, layer.sc * SCALE_FACTOR);
			ctx.strokeStyle = layer.col;
			ctx.fillStyle = layer.col;

			if (shapeStyle === "CIRCLE_SINGLE") { ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(0, 0, 326, 0, Math.PI * 2); ctx.stroke(); }
			if (["CIRCLE_DOUBLE", "PENTAGRAM_CIRCLE", "COLLECTIBLE_COMBO"].includes(shapeStyle)) {
				ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(0, 0, 326, 0, Math.PI * 2); ctx.stroke();
				ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 226, 0, Math.PI * 2); ctx.stroke();
			}
			if (["SQUARE_FRAME", "COLLECTIBLE_COMBO"].includes(shapeStyle)) { ctx.lineWidth = 16; ctx.strokeRect(-290, -290, 580, 580); ctx.lineWidth = 6; ctx.strokeRect(-234, -234, 468, 468); }
			if (shapeStyle === "RECTANGLE_SEAL") { ctx.lineWidth = 16; ctx.strokeRect(-334, -220, 668, 440); ctx.lineWidth = 6; ctx.strokeRect(-276, -164, 552, 328); }
			if (["TRIANGLE_SIGIL", "COLLECTIBLE_COMBO"].includes(shapeStyle)) {
				ctx.save(); ctx.rotate(starAngle); ctx.lineWidth = 15; ctx.beginPath();
				for (let k = 0; k < 3; k++) { const a = (k * 2 * Math.PI) / 3 - Math.PI / 2; if (k === 0) ctx.moveTo(Math.cos(a) * 340, Math.sin(a) * 340); else ctx.lineTo(Math.cos(a) * 340, Math.sin(a) * 340); }
				ctx.closePath(); ctx.stroke(); ctx.restore();
			}
			if (shapeStyle === "STAR_HEXAGON") {
				ctx.save(); ctx.rotate(starAngle); ctx.lineWidth = 12; ctx.beginPath();
				for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8, r = k % 2 === 0 ? 336 : 248; if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
				ctx.closePath(); ctx.stroke(); ctx.restore();
			}
			if (["PENTAGRAM_CIRCLE", "COLLECTIBLE_COMBO"].includes(shapeStyle)) {
				ctx.save(); ctx.rotate(starAngle); ctx.lineWidth = 6; ctx.globalAlpha = 0.72 * layer.alphaMul;
				const pts = Array.from({ length: 5 }, (_, k) => { const a = (k * 2 * Math.PI) / 5 - Math.PI / 2; return [Math.cos(a) * 304, Math.sin(a) * 304]; });
				ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
				for (const k of [2, 4, 1, 3, 0]) ctx.lineTo(pts[k][0], pts[k][1]);
				ctx.stroke(); ctx.restore();
			}

			ctx.font = "900 34px 'Fira Code', Consolas, monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
			if (shapeStyle === "TRIANGLE_SIGIL") {
				ctx.save(); ctx.rotate(starAngle);
				const verts = Array.from({ length: 3 }, (_, k) => { const a = (k * 2 * Math.PI) / 3 - Math.PI / 2; return [Math.cos(a) * 292, Math.sin(a) * 292]; });
				const perEdge = Math.floor(Math.min(ringText.length, 54) / 3);
				for (let e = 0; e < 3; e++) {
					const [x1, y1] = verts[e], [x2, y2] = verts[(e + 1) % 3], ang = Math.atan2(y2 - y1, x2 - x1);
					for (let s = 0; s < perEdge; s++) { const p = (s + 1) / (perEdge + 1); ctx.save(); ctx.translate(x1 + (x2 - x1) * p, y1 + (y2 - y1) * p); ctx.rotate(ang); ctx.fillText(ringText[e * perEdge + s], 0, 0); ctx.restore(); }
				}
				ctx.restore();
			} else if (shapeStyle === "SQUARE_FRAME" || shapeStyle === "RECTANGLE_SEAL") {
				const hw = shapeStyle === "RECTANGLE_SEAL" ? 305 : 262, hh = shapeStyle === "RECTANGLE_SEAL" ? 192 : 262;
				const verts = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]], perSide = Math.floor(Math.min(ringText.length, 64) / 4);
				for (let e = 0; e < 4; e++) {
					const [x1, y1] = verts[e], [x2, y2] = verts[(e + 1) % 4], ang = Math.atan2(y2 - y1, x2 - x1);
					for (let s = 0; s < perSide; s++) { const p = (s + 1) / (perSide + 1); ctx.save(); ctx.translate(x1 + (x2 - x1) * p, y1 + (y2 - y1) * p); ctx.rotate(ang); ctx.fillText(ringText[e * perSide + s], 0, 0); ctx.restore(); }
				}
			} else {
				const count = Math.min(ringText.length, 56);
				for (let k = 0; k < count; k++) { ctx.save(); ctx.rotate((k / count) * Math.PI * 2); ctx.translate(0, -276); ctx.fillText(ringText[k], 0, 0); ctx.restore(); }
			}

			ctx.font = `900 ${wrappedCenter.fontSize}px 'Fira Code', Consolas, monospace`;
			const nC = wrappedCenter.lines.length, centerY = -28;
			for (let i = 0; i < nC; i++) ctx.fillText(wrappedCenter.lines[i], 0, centerY + (i - (nC - 1) / 2) * wrappedCenter.lineHeight);
			const tierTop = Math.max(48, centerY + ((nC - 1) / 2) * wrappedCenter.lineHeight + wrappedCenter.lineHeight * 0.5 + 16);
			ctx.save(); ctx.lineWidth = 3.5; ctx.beginPath(); const sw = Math.min(130, Math.max(45, maxTextW * 0.26));
			ctx.moveTo(-sw, tierTop - 11); ctx.lineTo(sw, tierTop - 11); ctx.stroke(); ctx.restore();
			ctx.font = `900 ${wrappedTier.fontSize}px 'Fira Code', Consolas, monospace`;
			for (let j = 0; j < wrappedTier.lines.length; j++) ctx.fillText(wrappedTier.lines[j], 0, tierTop + 12 + j * wrappedTier.lineHeight);
			ctx.restore();
		}

		// Elemental Stamp Wear & Noise Ink Erosion Pass
		ctx.save();
		ctx.fillStyle = stampColor;
		const SPLATTER_COUNT = 22 + Math.floor(nextRnd() * 34);
		for (let sp = 0; sp < SPLATTER_COUNT; sp++) {
			const ANG = nextRnd() * Math.PI * 2;
			const DIST = (160 + nextRnd() * 265) * SCALE_FACTOR;
			const SX = HALF_CANVAS + Math.cos(ANG) * DIST;
			const SY = HALF_CANVAS + Math.sin(ANG) * DIST;
			const SR = (2 + nextRnd() * 9) * SCALE_FACTOR;
			ctx.globalAlpha = 0.35 + nextRnd() * 0.55;
			ctx.beginPath();
			ctx.arc(SX, SY, SR, 0, Math.PI * 2);
			ctx.fill();
		}
		if (STAMP_ELEMENT === "ELECTRICITY") {
			ctx.strokeStyle = stampColor;
			ctx.lineWidth = 4 * SCALE_FACTOR;
			ctx.globalAlpha = 0.8;
			for (let z = 0; z < 4; z++) {
				let zx = (220 + nextRnd() * 480) * SCALE_FACTOR;
				let zy = (220 + nextRnd() * 480) * SCALE_FACTOR;
				ctx.beginPath();
				ctx.moveTo(zx, zy);
				for (let seg = 0; seg < 6; seg++) {
					zx += (nextRnd() - 0.5) * 90 * SCALE_FACTOR;
					zy += (nextRnd() - 0.5) * 90 * SCALE_FACTOR;
					ctx.lineTo(zx, zy);
				}
				ctx.stroke();
			}
		}
		ctx.restore();

		const ERODE_STEP = 4;
		const IMG_DATA = ctx.getImageData(0, 0, STAMP_CANVAS_SIZE, STAMP_CANVAS_SIZE);
		const PIX = IMG_DATA.data;
		const ERODE_OFFSET = sIdx * 17.3;
		for (let py = 0; py < STAMP_CANVAS_SIZE; py += ERODE_STEP) {
			for (let px = 0; px < STAMP_CANVAS_SIZE; px += ERODE_STEP) {
				const NOISE_VAL = NOISE_LIB.fbm((px / SCALE_FACTOR) * 0.022 + ERODE_OFFSET, (py / SCALE_FACTOR) * 0.022 + ERODE_OFFSET, 2);
				const RIDGE_VAL = NOISE_LIB.ridge((px / SCALE_FACTOR) * 0.035 - ERODE_OFFSET, (py / SCALE_FACTOR) * 0.035, 2);
				let KEEP_MUL = 1.0;
				if (NOISE_VAL < 0.34) KEEP_MUL = 0.12;
				else if (RIDGE_VAL > 0.78) KEEP_MUL = 0.35;
				if (KEEP_MUL < 0.99) {
					for (let dy = 0; dy < ERODE_STEP && py + dy < STAMP_CANVAS_SIZE; dy++) {
						for (let dx = 0; dx < ERODE_STEP && px + dx < STAMP_CANVAS_SIZE; dx++) {
							const IDX = ((py + dy) * STAMP_CANVAS_SIZE + (px + dx)) * 4 + 3;
							PIX[IDX] = Math.round(PIX[IDX] * KEEP_MUL);
						}
					}
				}
			}
		}
		ctx.putImageData(IMG_DATA, 0, 0);

		const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
		if (blob) results.push({ PNG_BYTES: new Uint8Array(await blob.arrayBuffer()), OFFSET_X_PERCENT: offsetX, OFFSET_Y_PERCENT: offsetY, COLOR: stampColor, SHAPE_STYLE: shapeStyle, SIZE_SCALE: sizeScale });
	}
	return results;
}

async function decodePngBytesToImages(list) {
	const out = [];
	for (const item of list || []) {
		if (!item?.PNG_BYTES) continue;
		const url = URL.createObjectURL(new Blob([item.PNG_BYTES], { type: "image/png" }));
		try {
			const img = await new Promise((res, rej) => { const el = new Image(); el.onload = () => res(el); el.onerror = rej; el.src = url; });
			out.push({ ...item, img });
		} finally { URL.revokeObjectURL(url); }
	}
	return out;
}

function measureWrappedLines(ctx, text, fontSpec, maxWidth) {
	ctx.font = fontSpec;
	const out = [];
	for (const para of String(text || "").split("\n")) {
		let cur = "";
		for (const w of para.split(" ")) {
			const cand = cur ? `${cur} ${w}` : w;
			if (ctx.measureText(cand).width > maxWidth && cur) { out.push(cur); cur = w; } else cur = cand;
		}
		out.push(cur);
	}
	return out;
}

async function renderPaperToCanvas(payload, isContractMode, checkedStates, options = {}) {
	const { exportWidth = 1400, cachedBgCanvas = null, loadedStampImgs = null, stampSlamProgress = 1.0 } = options;
	const theme = payload.PAPER_THEME, padX = Math.round(exportWidth * 0.038), contentW = exportWidth - padX * 2;
	const mCtx = document.createElement("canvas").getContext("2d");

	let exportHeight = 780, ticketLines = [], contractData = null;
	if (!isContractMode) {
		for (let i = 0; i < (payload.PREVIEW_ENTRIES || []).length; i++) {
			const e = payload.PREVIEW_ENTRIES[i], fs = i === 0 ? "bold 24px 'Fira Code', Consolas, monospace" : "20px 'Fira Code', Consolas, monospace";
			const ipx = (e.DEPTH || 0) * 26;
			for (const wline of measureWrappedLines(mCtx, e.TEXT, fs, Math.max(200, contentW - 48 - ipx))) ticketLines.push({ TEXT: wline, IS_HEADER: i === 0, INDENT_PX: ipx });
		}
		exportHeight = Math.max(540, 160 + ticketLines.length * 30 + 100);
	} else {
		const innerW = contentW - 48;
		const pairLines = measureWrappedLines(mCtx, `TICKET: ${payload.TICKET_NAME || ""} (DATE: ${payload.TICKET_DATE || ""})`, "17px 'Fira Code', Consolas, monospace", contentW - 44);
		const mainHeadLines = measureWrappedLines(mCtx, `MAIN TASK: [x] ${payload.TASK_TEXT}`, "19px 'Fira Code', Consolas, monospace", contentW - 44);
		const headerH = 104 + pairLines.length * 23 + mainHeadLines.length * 25, promptH = 54;
		const items = [{ LINES: measureWrappedLines(mCtx, `[x] ${payload.TASK_TEXT}`, "bold 19px 'Fira Code', Consolas, monospace", innerW - 24), IS_CHECKED: true, IS_TEXT: false, INDENT_PX: 0 }];

		// Keep task list clean without inline rewards; render all earned rewards below the tasks
		let cbIdx = 0;
		const CHECKED_REWARD_ENTRIES = [];
		for (const child of payload.CHILDREN || []) {
			const ipx = (child.DEPTH || 1) * 26, mw = Math.max(200, innerW - 24 - ipx);
			if (child.IS_CHECKBOX) {
				const CHECKBOX_INDEX = cbIdx++;
				const done = !!(checkedStates && checkedStates[CHECKBOX_INDEX]) || child.IS_CHECKED;
				let FLAG_PREFIX = "[ ]";
				if (done) FLAG_PREFIX = "[x]";
				const CLEAN_TEXT = `${FLAG_PREFIX} ${child.SUBTASK_TEXT}`;
				items.push({ LINES: measureWrappedLines(mCtx, CLEAN_TEXT, "17px 'Fira Code', Consolas, monospace", mw), IS_CHECKED: done, IS_TEXT: false, INDENT_PX: ipx });
				if (done && payload.SUBTASK_REWARDS && payload.SUBTASK_REWARDS[CHECKBOX_INDEX]) {
					CHECKED_REWARD_ENTRIES.push({ LABEL: child.SUBTASK_TEXT, TEXT: payload.SUBTASK_REWARDS[CHECKBOX_INDEX] });
				}
			} else items.push({ LINES: measureWrappedLines(mCtx, child.SUBTASK_TEXT, "17px 'Fira Code', Consolas, monospace", mw), IS_CHECKED: false, IS_TEXT: true, INDENT_PX: ipx });
		}
		if (payload.DESCRIPTION_TEXT) items.push({ LINES: measureWrappedLines(mCtx, `INFO: ${payload.DESCRIPTION_TEXT}`, "17px 'Fira Code', Consolas, monospace", innerW), IS_CHECKED: false, IS_TEXT: true, INDENT_PX: 0 });
		if (payload.COMMENTARY_TEXT) items.push({ LINES: measureWrappedLines(mCtx, `NOTE: ${payload.COMMENTARY_TEXT}`, "17px 'Fira Code', Consolas, monospace", innerW), IS_CHECKED: false, IS_TEXT: true, INDENT_PX: 0 });
		items.push({ LINES: measureWrappedLines(mCtx, `REWARD (${payload.TASK_TEXT}): ${payload.MAIN_REWARD_TEXT}`, "17px 'Fira Code', Consolas, monospace", innerW - 24), IS_CHECKED: false, IS_TEXT: false, INDENT_PX: 0 });
		for (let rIdx = 0; rIdx < CHECKED_REWARD_ENTRIES.length; rIdx++) {
			const ENTRY = CHECKED_REWARD_ENTRIES[rIdx];
			items.push({ LINES: measureWrappedLines(mCtx, `REWARD (${ENTRY.LABEL}): ${ENTRY.TEXT}`, "17px 'Fira Code', Consolas, monospace", innerW - 24), IS_CHECKED: false, IS_TEXT: false, INDENT_PX: 0 });
		}

		let stackH = 72;
		for (const it of items) stackH += it.IS_TEXT ? it.LINES.length * 23 + 14 : it.LINES.length * 23 + 26;
		const bodyH = Math.max(240, stackH + 16);
		// Extra bottom height (+170) gives the rarity badge its own row below the seed
		exportHeight = Math.max(810, 44 + headerH + 18 + promptH + 18 + bodyH + 170);
		contractData = { pairLines, mainHeadLines, headerH, promptH, items, bodyH };
	}

	const canvas = document.createElement("canvas"); canvas.width = exportWidth; canvas.height = exportHeight;
	const ctx = canvas.getContext("2d");
	if (cachedBgCanvas && cachedBgCanvas.width === exportWidth && cachedBgCanvas.height === exportHeight) ctx.drawImage(cachedBgCanvas, 0, 0);
	else ctx.drawImage(renderBackgroundArtwork(exportWidth, exportHeight, payload.SEED_HASH, theme, { imageLuminance: payload.IMAGE_LUMINANCE || null, taskText: payload.TASK_TEXT }).canvas, 0, 0);

	ctx.strokeStyle = theme.BORDER_COLOR; ctx.lineWidth = 10; ctx.strokeRect(10, 10, exportWidth - 20, exportHeight - 20);
	ctx.textBaseline = "top"; ctx.textAlign = "left";

	if (!isContractMode) {
		const boxH = ticketLines.length * 30 + 44;
		ctx.fillStyle = theme.CARD_BACKGROUND; ctx.fillRect(padX, 40, contentW, boxH);
		ctx.strokeStyle = theme.BORDER_COLOR; ctx.lineWidth = 4; ctx.strokeRect(padX, 40, contentW, boxH);
		let cy = 62; ctx.fillStyle = theme.TEXT_INK_COLOR;
		for (const le of ticketLines) { ctx.font = le.IS_HEADER ? "bold 24px 'Fira Code', Consolas, monospace" : "20px 'Fira Code', Consolas, monospace"; ctx.fillText(le.TEXT, padX + 24 + le.INDENT_PX, cy); cy += 30; }
	} else {
		const { pairLines, mainHeadLines, headerH, promptH, items, bodyH } = contractData;
		ctx.fillStyle = theme.CARD_BACKGROUND; ctx.fillRect(padX, 36, contentW, headerH);
		ctx.strokeStyle = theme.BORDER_COLOR; ctx.lineWidth = 4; ctx.strokeRect(padX, 36, contentW, headerH);
		ctx.fillStyle = theme.TEXT_INK_COLOR; ctx.font = "bold 24px 'Fira Code', Consolas, monospace";
		ctx.fillText(`CONTRACT CLOSURE // ${payload.CHECKLIST_HEADING.toUpperCase()}`, padX + 22, 54);
		ctx.font = "17px 'Fira Code', Consolas, monospace"; let hy = 90;
		for (const pl of pairLines) { ctx.fillText(pl, padX + 22, hy); hy += 23; }
		ctx.font = "19px 'Fira Code', Consolas, monospace";
		for (const ml of mainHeadLines) { ctx.fillText(ml, padX + 22, hy); hy += 25; }
		ctx.fillText(`SUBTASKS: ${(payload.CHILDREN || []).filter((c) => c.IS_CHECKBOX).length}   |   TIER: ${payload.RARITY_TIER}`, padX + 22, hy + 4);

		const promptY = 36 + headerH + 18;
		ctx.fillStyle = theme.CARD_BACKGROUND; ctx.fillRect(padX, promptY, contentW, promptH);
		ctx.strokeStyle = theme.BORDER_COLOR; ctx.lineWidth = 4; ctx.strokeRect(padX, promptY, contentW, promptH);
		ctx.fillStyle = theme.TEXT_INK_COLOR; ctx.font = "bold 21px 'Fira Code', Consolas, monospace"; ctx.textAlign = "center";
		ctx.fillText(options.promptBannerText || "CONTRACT SEALED!!", exportWidth / 2, promptY + 15); ctx.textAlign = "left";

		const bodyY = promptY + promptH + 18;
		ctx.fillStyle = theme.CARD_BACKGROUND; ctx.fillRect(padX, bodyY, contentW, bodyH);
		ctx.strokeStyle = theme.BORDER_COLOR; ctx.lineWidth = 4; ctx.strokeRect(padX, bodyY, contentW, bodyH);
		ctx.fillStyle = theme.TEXT_INK_COLOR; ctx.font = "bold 21px 'Fira Code', Consolas, monospace";
		ctx.fillText("TASKS & SUBTASKS", padX + 24, bodyY + 18);

		let cy = bodyY + 58;
		for (let idx = 0; idx < items.length; idx++) {
			const it = items[idx], ix = padX + 24 + it.INDENT_PX, iw = Math.max(180, contentW - 48 - it.INDENT_PX);
			if (it.IS_TEXT) {
				ctx.fillStyle = theme.TEXT_INK_COLOR; ctx.font = "17px 'Fira Code', Consolas, monospace";
				for (const l of it.LINES) { ctx.fillText(l, ix, cy); cy += 23; } cy += 12;
			} else {
				const ih = it.LINES.length * 23 + 14;
				ctx.fillStyle = it.IS_CHECKED ? "rgba(34, 197, 94, 0.28)" : theme.CARD_BACKGROUND; ctx.fillRect(ix, cy, iw, ih);
				ctx.strokeStyle = theme.BORDER_COLOR; ctx.lineWidth = 2; ctx.strokeRect(ix, cy, iw, ih);
				ctx.fillStyle = theme.TEXT_INK_COLOR; ctx.font = idx === 0 ? "bold 19px 'Fira Code', Consolas, monospace" : "17px 'Fira Code', Consolas, monospace";
				for (let li = 0; li < it.LINES.length; li++) ctx.fillText(it.LINES[li], ix + 12, cy + 7 + li * 23);
				cy += ih + 10;
			}
		}
	}

	if (payload.BARCODE_ITEMS?.length > 0) {
		// Place rarity badge on a dedicated second row below the barcode and seed so they never overlap
		let barY = exportHeight - 80;
		let FOOTER_BOX_HEIGHT = 54;
		if (isContractMode) {
			barY = exportHeight - 134;
			FOOTER_BOX_HEIGHT = 104;
		}
		ctx.fillStyle = theme.CARD_BACKGROUND; ctx.fillRect(padX, barY - 10, contentW, FOOTER_BOX_HEIGHT);
		ctx.strokeStyle = theme.BORDER_COLOR; ctx.lineWidth = 3; ctx.strokeRect(padX, barY - 10, contentW, FOOTER_BOX_HEIGHT);
		let bx = padX + 16; ctx.font = "bold 19px 'Fira Code', Consolas, monospace";
		for (const bi of payload.BARCODE_ITEMS) { ctx.fillStyle = bi.COLOR; ctx.fillText(bi.TEXT, bx, barY + 4); bx += ctx.measureText(bi.TEXT).width; }
		ctx.fillStyle = theme.TEXT_INK_COLOR; ctx.fillText(`  ${payload.BARCODE_SEED_LABEL}`, bx, barY + 4);
		if (isContractMode) {
			const badge = `${payload.RARITY_TIER} • ${payload.STAMP_SHAPE_STYLE} • #${payload.SERIAL_NUMBER}`;
			let BADGE_FONT_SIZE = 15;
			ctx.font = `bold ${BADGE_FONT_SIZE}px 'Fira Code', Consolas, monospace`;
			while (ctx.measureText(badge).width + 26 > contentW - 32 && BADGE_FONT_SIZE > 10) {
				BADGE_FONT_SIZE -= 1;
				ctx.font = `bold ${BADGE_FONT_SIZE}px 'Fira Code', Consolas, monospace`;
			}
			const bw = ctx.measureText(badge).width + 22;
			const bPosX = padX + 16;
			const BADGE_Y = barY + 40;
			ctx.fillStyle = theme.ACCENT_BACKGROUND; ctx.fillRect(bPosX, BADGE_Y, bw, 36);
			ctx.strokeStyle = theme.BORDER_COLOR; ctx.lineWidth = 2; ctx.strokeRect(bPosX, BADGE_Y, bw, 36);
			ctx.fillStyle = theme.ACCENT_INK; ctx.fillText(badge, bPosX + 11, BADGE_Y + 9);
		}
	}

	if (isContractMode && stampSlamProgress > 0) {
		const stamps = loadedStampImgs || await decodePngBytesToImages(payload.WORD_STAMP_IMAGES);
		const baseSize = Math.floor(Math.min(exportWidth, exportHeight) * 0.34);
		const animScale = 1 + (1 - Math.min(1, stampSlamProgress)) * 1.8, animAlpha = Math.min(1, stampSlamProgress * 1.4);
		for (const st of stamps) {
			if (!st.img) continue;
			const ds = Math.floor(baseSize * (st.SIZE_SCALE || 1) * animScale);
			// Position stamp centered at percentage coordinates within 20-30% border padding
			const CENTER_X = Math.floor((st.OFFSET_X_PERCENT / 100) * exportWidth);
			const CENTER_Y = Math.floor((st.OFFSET_Y_PERCENT / 100) * exportHeight);
			const dx = Math.max(30, Math.min(exportWidth - ds - 30, Math.floor(CENTER_X - ds * 0.5)));
			const dy = Math.max(30, Math.min(exportHeight - ds - 30, Math.floor(CENTER_Y - ds * 0.5)));
			ctx.save(); ctx.globalAlpha = animAlpha; ctx.globalCompositeOperation = theme.INK_BLEND_MODE;
			ctx.drawImage(st.img, dx, dy, ds, ds); ctx.restore();
		}
	}
	return canvas;
}

async function canvasToPngBytes(canvas) {
	const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
	return blob ? new Uint8Array(await blob.arrayBuffer()) : null;
}

// Full-Size MP4 / WebM Video Exporter with Pre-Baked Stamp Layer, Even Dimensions, Multi-Codec Fallback & Timeout Safety
async function recordReceiptVideo(payload, checkedStates) {
	if (typeof MediaRecorder === "undefined" || !payload.AUDIO_SAMPLES) return null;
	const candidates = [
		{ mime: "video/mp4;codecs=avc1.640032,mp4a.40.2", ext: "mp4" },
		{ mime: "video/mp4;codecs=avc1.4D402A,mp4a.40.2", ext: "mp4" },
		{ mime: "video/mp4;codecs=avc1.42E01E,mp4a.40.2", ext: "mp4" },
		{ mime: "video/mp4;codecs=avc1,opus", ext: "mp4" },
		{ mime: "video/mp4", ext: "mp4" },
		{ mime: "video/webm;codecs=vp9,opus", ext: "webm" },
		{ mime: "video/webm;codecs=vp8,opus", ext: "webm" },
		{ mime: "video/webm", ext: "webm" }
	];
	const SUPPORTED_CODECS = candidates.filter((c) => MediaRecorder.isTypeSupported(c.mime));
	if (SUPPORTED_CODECS.length === 0) return null;

	try {
		const EXPORT_WIDTH = 1400;
		const loadedStamps = await decodePngBytesToImages(payload.WORD_STAMP_IMAGES);
		const FINAL_PAPER = await renderPaperToCanvas(payload, true, checkedStates, {
			exportWidth: EXPORT_WIDTH,
			loadedStampImgs: loadedStamps,
			stampSlamProgress: 0
		});
		const FULL_WIDTH = FINAL_PAPER.width;
		const FULL_HEIGHT = FINAL_PAPER.height;
		const bgFull = renderBackgroundArtwork(FULL_WIDTH, FULL_HEIGHT, payload.SEED_HASH, payload.PAPER_THEME, {
			imageLuminance: payload.IMAGE_LUMINANCE || null,
			taskText: payload.TASK_TEXT
		}).canvas;

		// Keep full closed contract visible (zero panning/cropping) while scaling only if exceeding 1920px codec bounds & enforcing even H.264 dimensions
		const MAX_CODEC_DIMENSION = 1920;
		let VIDEO_SCALE = 1.0;
		if (Math.max(FULL_WIDTH, FULL_HEIGHT) > MAX_CODEC_DIMENSION) {
			VIDEO_SCALE = MAX_CODEC_DIMENSION / Math.max(FULL_WIDTH, FULL_HEIGHT);
		}
		const VIDEO_WIDTH = Math.max(2, Math.floor((FULL_WIDTH * VIDEO_SCALE) / 2) * 2);
		const VIDEO_HEIGHT = Math.max(2, Math.floor((FULL_HEIGHT * VIDEO_SCALE) / 2) * 2);

		// Pre-bake all 1..100 stamps onto one composite layer so per-frame drawing is instant
		const ALL_STAMPS_CANVAS = document.createElement("canvas");
		ALL_STAMPS_CANVAS.width = FULL_WIDTH;
		ALL_STAMPS_CANVAS.height = FULL_HEIGHT;
		const STAMPS_CTX = ALL_STAMPS_CANVAS.getContext("2d");
		const BASE_STAMP_SIZE = Math.floor(Math.min(FULL_WIDTH, FULL_HEIGHT) * 0.34);
		for (const st of loadedStamps) {
			if (!st.img) continue;
			const STAMP_DRAW_SIZE = Math.floor(BASE_STAMP_SIZE * (st.SIZE_SCALE || 1));
			const CENTER_X = Math.floor((st.OFFSET_X_PERCENT / 100) * FULL_WIDTH);
			const CENTER_Y = Math.floor((st.OFFSET_Y_PERCENT / 100) * FULL_HEIGHT);
			const DRAW_X = Math.max(30, Math.min(FULL_WIDTH - STAMP_DRAW_SIZE - 30, Math.floor(CENTER_X - STAMP_DRAW_SIZE * 0.5)));
			const DRAW_Y = Math.max(30, Math.min(FULL_HEIGHT - STAMP_DRAW_SIZE - 30, Math.floor(CENTER_Y - STAMP_DRAW_SIZE * 0.5)));
			STAMPS_CTX.drawImage(st.img, DRAW_X, DRAW_Y, STAMP_DRAW_SIZE, STAMP_DRAW_SIZE);
		}

		// Pre-render progressive subtask reveal frames
		const CHECKBOX_CHILDREN = (payload.CHILDREN || []).filter((c) => c.IS_CHECKBOX);
		const PROG_STATES = [];
		const EMPTY_STATE = CHECKBOX_CHILDREN.map((c) => !!c.IS_CHECKED);
		PROG_STATES.push({ states: EMPTY_STATE, banner: "SEALING CONTRACT..." });
		for (let i = 0; i < CHECKBOX_CHILDREN.length; i++) {
			const STEP_STATE = EMPTY_STATE.map((val, idx) => idx <= i ? !!checkedStates[idx] : val);
			PROG_STATES.push({ states: STEP_STATE, banner: `SUBTASK STAMPED (${i + 1} / ${CHECKBOX_CHILDREN.length})` });
		}
		PROG_STATES.push({ states: [...checkedStates], banner: "CONTRACT SEALED!!" });

		const PREBAKED_SHEETS = [];
		for (let s = 0; s < PROG_STATES.length; s++) {
			const SHEET_CANVAS = await renderPaperToCanvas(payload, true, PROG_STATES[s].states, {
				exportWidth: FULL_WIDTH,
				cachedBgCanvas: bgFull,
				loadedStampImgs: loadedStamps,
				stampSlamProgress: 0,
				promptBannerText: PROG_STATES[s].banner
			});
			PREBAKED_SHEETS.push(SHEET_CANVAS);
		}

		const videoCanvas = document.createElement("canvas");
		videoCanvas.width = VIDEO_WIDTH;
		videoCanvas.height = VIDEO_HEIGHT;
		const vCtx = videoCanvas.getContext("2d");

		for (let codecIndex = 0; codecIndex < SUPPORTED_CODECS.length; codecIndex++) {
			const CHOSEN_CODEC = SUPPORTED_CODECS[codecIndex];
			const audioCtx = new window.AudioContext();
			if (audioCtx.state === "suspended") await audioCtx.resume();
			const sr = 44100, audioBuf = audioCtx.createBuffer(1, payload.AUDIO_SAMPLES.length, sr);
			audioBuf.copyToChannel(payload.AUDIO_SAMPLES, 0);
			const dest = audioCtx.createMediaStreamDestination(), srcNode = audioCtx.createBufferSource();
			srcNode.buffer = audioBuf;
			const gainNode = audioCtx.createGain();
			gainNode.gain.setValueAtTime(Math.max(0.05, SETTINGS.SOUND_LOUDNESS), audioCtx.currentTime);
			srcNode.connect(gainNode); gainNode.connect(dest);

			const combinedStream = new MediaStream([...videoCanvas.captureStream(24).getVideoTracks(), ...dest.stream.getAudioTracks()]);
			let recorder = null;
			try {
				recorder = new MediaRecorder(combinedStream, { mimeType: CHOSEN_CODEC.mime, videoBitsPerSecond: 2400000 });
			} catch (recErr) {
				try { await audioCtx.close(); } catch (e) {}
				continue;
			}

			const chunks = [];
			recorder.ondataavailable = (ev) => { if (ev.data?.size > 0) chunks.push(ev.data); };
			const totalDurationMs = Math.round((payload.AUDIO_SAMPLES.length / sr) * 1000);
			const startMs = performance.now();
			let drawInterval = null;
			let HAS_RESOLVED = false;

			const drawFrame = () => {
				const elapsed = performance.now() - startMs;
				const p = Math.min(1, elapsed / totalDurationMs);
				let slamP = 0;
				if (p >= 0.14) slamP = Math.min(1, (p - 0.14) / 0.16);

				let SHEET_INDEX = 0;
				if (p >= 0.30 && PREBAKED_SHEETS.length > 1) {
					const SUB_T = Math.min(1, (p - 0.30) / 0.56);
					SHEET_INDEX = Math.min(PREBAKED_SHEETS.length - 1, 1 + Math.floor(SUB_T * (PREBAKED_SHEETS.length - 1)));
				}
				const ACTIVE_SHEET = PREBAKED_SHEETS[SHEET_INDEX];

				vCtx.clearRect(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);
				vCtx.save();
				vCtx.scale(VIDEO_WIDTH / FULL_WIDTH, VIDEO_HEIGHT / FULL_HEIGHT);
				const vidMix = getVisualMixProfile(payload.SEED_HASH);
				if (vidMix.USE_SHAKE !== "CALM" && p >= 0.16 && p <= 0.27) {
					const shake = (0.27 - p) * (vidMix.USE_SHAKE === "HYPER" ? 110 : 28);
					vCtx.translate(Math.sin(elapsed * 0.22) * shake, Math.cos(elapsed * 0.29) * shake);
				}
				vCtx.drawImage(ACTIVE_SHEET, 0, 0);

				if (slamP > 0) {
					const ANIM_SCALE = 1 + (1 - Math.min(1, slamP)) * (vidMix.USE_SHAKE === "HYPER" ? 1.4 : (vidMix.USE_SHAKE === "MIXED" ? 0.65 : 0.22));
					const ANIM_ALPHA = Math.min(1, slamP * 1.4);
					vCtx.save();
					vCtx.globalAlpha = ANIM_ALPHA;
					vCtx.globalCompositeOperation = payload.PAPER_THEME.INK_BLEND_MODE;
					vCtx.translate(FULL_WIDTH * 0.5, FULL_HEIGHT * 0.5);
					vCtx.scale(ANIM_SCALE, ANIM_SCALE);
					vCtx.drawImage(ALL_STAMPS_CANVAS, -FULL_WIDTH * 0.5, -FULL_HEIGHT * 0.5);
					vCtx.restore();
				}
				vCtx.restore();
			};

			drawFrame();
			const RECORD_RESULT = await new Promise((resolve) => {
				const FINISH_CLEAN = async (isSuccess) => {
					if (HAS_RESOLVED) return;
					HAS_RESOLVED = true;
					if (drawInterval) clearInterval(drawInterval);
					try { await audioCtx.close(); } catch (e) {}
					if (!isSuccess || chunks.length === 0) {
						resolve(null);
						return;
					}
					const blob = new Blob(chunks, { type: CHOSEN_CODEC.mime });
					if (blob.size > 0) resolve({ bytes: new Uint8Array(await blob.arrayBuffer()), ext: CHOSEN_CODEC.ext });
					else resolve(null);
				};

				recorder.onstop = () => FINISH_CLEAN(true);
				recorder.onerror = () => FINISH_CLEAN(false);
				recorder.start(120);
				srcNode.start();
				drawInterval = setInterval(drawFrame, 42);
				setTimeout(() => {
					if (recorder.state === "recording") {
						try { recorder.stop(); } catch (e) { FINISH_CLEAN(false); }
					}
				}, totalDurationMs + 120);
				// Hard safety timeout so MediaRecorder can never hang indefinitely
				setTimeout(() => { FINISH_CLEAN(false); }, totalDurationMs + 3500);
			});

			if (RECORD_RESULT) return RECORD_RESULT;
		}
		return null;
	} catch (err) {
		if (SETTINGS.DEBUG_MODE) console.log("[STAMPSTAMPSTAMP DEBUG] Video capture failed, falling back to PNG+WAV:", err);
		return null;
	}
}

// ============================================================================
// MAIN PLUGIN CLASS
// ============================================================================

class STAMP_STAMP_STAMP_PLUGIN extends Plugin {
	async onload() {
		this.RUNTIME = {
			datetime: "", DATE_FOLDER: "", PLUGIN_RUNNING: false, PLUGIN_SCAN_RUNNING: false,
			PENDING_ACTION: "", REQUEST_MUSIC_ON_ACTION: false, SPICETIFY_HTTP_SERVER: null,
			SPICETIFY_PENDING_COMMAND: null, SPICETIFY_LAST_POLL_TIMESTAMP: 0,
			ACTIVE_RECEIPT_PAYLOAD: null, STYLE_ELEMENT: null, CURRENT_WORK_CHECKLISTS: []
		};
		await this.LOAD_SETTINGS();
		this.injectStyles();
		this.startSpicetifyBridge();
		this.registerCommands();
		this.addSettingTab(new STAMP_SETTING_TAB(this.app, this));
	}

	injectStyles() {
		const styleNode = document.createElement("style");
		styleNode.id = "stampstampstamp-inline-styles";
		styleNode.textContent = `
			.stamp-modal-shell { pointer-events: none !important; background: transparent !important; }
			.stamp-modal-shell .modal-bg, .stamp-modal-shell .modal-close-button { display: none !important; pointer-events: none !important; }
			.stamp-modal-shell .modal {
				pointer-events: auto !important; background: transparent !important; border: none !important;
				box-shadow: none !important; padding: 0 !important; overflow: visible !important;
				width: 80vw !important; max-width: 80vw !important; height: auto !important; max-height: 92vh !important;
				overflow-y: auto !important; font-family: "Fira Code", "Consolas", monospace; outline: none !important;
			}
			.stamp-paper-slot {
				background: #1c1917; height: 22px; border-radius: 6px 6px 2px 2px; box-shadow: 0 6px 14px rgba(0,0,0,0.55);
				position: relative; z-index: 4; margin: 0 auto; display: flex; align-items: center; justify-content: space-between;
				padding: 0 12px; color: #f5f5f4; font-size: 11px; letter-spacing: 1px;
			}
			.stamp-paper-sheet {
				background: var(--stamp-paper-background, #ffffff); color: var(--stamp-ink-color, #161616);
				font-family: "Fira Code", "Consolas", monospace; font-size: 15px; line-height: 1.35; padding: 16px;
				margin: -4px 10px 18px 10px; box-shadow: 0 24px 54px rgba(0,0,0,0.62); position: relative; z-index: 3;
				overflow: hidden; border: 4px solid var(--stamp-border-color, #1c1917); transition: transform 0.08s ease-out, box-shadow 0.15s ease;
			}
			.stamp-paper-sheet.is-window-focused { box-shadow: 0 24px 60px rgba(0,0,0,0.72), 0 0 0 3px var(--stamp-border-color, #f59e0b); }
			.stamp-paper-ascii-canvas { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 0; pointer-events: none; image-rendering: auto; }
			.stamp-paper-foreground { position: relative; z-index: 2; }
			.stamp-close-x-button {
				position: absolute; top: 8px; right: 8px; z-index: 12; background: var(--stamp-border-color, #161616);
				color: var(--stamp-button-text, #ffffff); border: 2px solid var(--stamp-ink-color, #161616);
				font-family: "Fira Code", "Consolas", monospace; font-size: 14px; font-weight: 900; padding: 4px 12px; cursor: pointer;
			}
			.stamp-close-x-button:hover { filter: brightness(1.18); }
			.stamp-content-box {
				position: relative; z-index: 2; background: var(--stamp-card-background, rgba(255,255,255,0.76));
				border: 2px solid var(--stamp-border-color, rgba(22,22,22,0.85)); padding: 12px; margin-bottom: 12px; backdrop-filter: blur(1px);
			}
			.stamp-content-box:last-child { margin-bottom: 0; }
			.stamp-subheader-text { font-size: 17px; font-weight: 800; letter-spacing: 1px; }
			.stamp-rarity-badge {
				display: inline-block; padding: 4px 10px; font-size: 12px; font-weight: 900; border: 2px solid var(--stamp-border-color, #161616);
				background: var(--stamp-accent-background, #fef08a); color: var(--stamp-accent-ink, #161616); letter-spacing: 0.8px;
			}
			.stamp-barcode-row { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; }
			.stamp-floating-overlay {
				position: absolute; width: clamp(190px, 31vh, 33vw); height: clamp(190px, 31vh, 33vw); pointer-events: none; z-index: 8;
				display: flex; align-items: center; justify-content: center; overflow: visible; mix-blend-mode: var(--stamp-ink-blend, multiply);
			}
			.stamp-round-pressure { position: absolute; inset: 0; border-radius: 50%; transform: scale(0.02); opacity: 0; transition: transform 0.04s linear, opacity 0.06s linear; }
			.stamp-round-image { width: 100%; height: 100%; object-fit: contain; opacity: 0; transform: scale(3.2) rotate(-20deg); position: relative; z-index: 3; }
			.stamp-round-image.is-slammed { animation: stamp-naruto-slam 0.28s cubic-bezier(0.16,1,0.3,1) forwards; }
			.stamp-round-image.is-slammed-mixed { animation: stamp-mixed-slam 0.30s cubic-bezier(0.2,1,0.35,1) forwards; }
			.stamp-round-image.is-slammed-calm { animation: stamp-calm-settle 0.34s cubic-bezier(0.22,1,0.36,1) forwards; }
			@keyframes stamp-naruto-slam { 0% { transform: scale(3.2) rotate(-22deg); opacity: 0; } 65% { transform: scale(0.92) rotate(-4deg); opacity: 1; } 100% { transform: scale(1) rotate(0deg); opacity: 1; } }
			@keyframes stamp-mixed-slam { 0% { transform: scale(1.85) rotate(-10deg); opacity: 0; } 70% { transform: scale(0.96) rotate(-2deg); opacity: 1; } 100% { transform: scale(1) rotate(0deg); opacity: 1; } }
			@keyframes stamp-calm-settle { 0% { transform: scale(1.22); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
			.stamp-side-checklist-item { padding: 8px 10px; margin-bottom: 8px; border: 1px solid var(--stamp-border-color, rgba(22,22,22,0.45)); background: var(--stamp-card-background, rgba(255,255,255,0.76)); font-size: 14px; cursor: pointer; }
			.stamp-side-checklist-item:last-child { margin-bottom: 0; }
			.stamp-side-checklist-item.is-checked { background: rgba(34,197,94,0.28); border-color: #16a34a; font-weight: 700; }
			.stamp-nested-note-item { padding: 4px 8px; margin-bottom: 6px; font-size: 13px; opacity: 0.9; }
			.stamp-subtask-banner { background: var(--stamp-border-color, #161616); color: var(--stamp-button-text, #ffffff); padding: 10px 12px; margin-top: 12px; text-align: center; font-weight: bold; font-size: 15px; cursor: pointer; border: 2px solid var(--stamp-ink-color, #161616); }
			.stamp-subtask-banner:hover { filter: brightness(1.12); }
			.stamp-internal-link { color: var(--stamp-border-color, #2563eb); text-decoration: underline; font-weight: 700; cursor: pointer; }
		`;
		document.head.appendChild(styleNode);
		this.RUNTIME.STYLE_ELEMENT = styleNode;
	}

	startSpicetifyBridge() {
		try {
			const server = require("http").createServer((req, res) => {
				res.setHeader("Access-Control-Allow-Origin", "*");
				res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
				if (req.method === "OPTIONS") { res.writeHead(204); res.end(); return; }
				if (req.url === "/poll") {
					this.RUNTIME.SPICETIFY_LAST_POLL_TIMESTAMP = Date.now();
					const cmd = this.RUNTIME.SPICETIFY_PENDING_COMMAND; this.RUNTIME.SPICETIFY_PENDING_COMMAND = null;
					res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify(cmd || {})); return;
				}
				res.writeHead(404); res.end();
			});
			server.on("error", () => {});
			server.listen(SETTINGS.SPICETIFY_BRIDGE_PORT, "127.0.0.1");
			this.RUNTIME.SPICETIFY_HTTP_SERVER = server;
		} catch (e) {}
	}

	registerCommands() {
		const defs = [
			{ id: "print-next-ticket", name: "Print Next Ticket", action: "PRINT_TICKET", music: false },
			{ id: "slam-and-stamp", name: "Slam & Stamp (Full Celebration)", action: "FULL_STAMP", music: false },
			{ id: "quick-stamp", name: "Quick Stamp (Silent Batch Close)", action: "QUICK_STAMP", music: false },
			{ id: "print-next-ticket-music", name: "Print Next Ticket + Start Music", action: "PRINT_TICKET", music: true },
			{ id: "slam-and-stamp-music", name: "Slam & Stamp (Full Celebration) + Start Music", action: "FULL_STAMP", music: true },
			{ id: "quick-stamp-music", name: "Quick Stamp (Silent Batch Close) + Start Music", action: "QUICK_STAMP", music: true }
		];
		for (const def of defs) {
			this.addCommand({
				id: `stampstampstamp-${def.id}`, name: def.name,
				callback: async () => { this.RUNTIME.PENDING_ACTION = def.action; this.RUNTIME.REQUEST_MUSIC_ON_ACTION = def.music; await this.PLUGIN_UPDATE(); }
			});
		}
	}

	async LOAD_SETTINGS() {
		const d = await this.loadData();
		if (d) {
			Object.assign(SETTINGS, d);
			if (typeof d.HYPER_VIVID === "boolean" && !d.VISUAL_INTENSITY) {
				SETTINGS.VISUAL_INTENSITY = d.HYPER_VIVID ? "HYPER_VIVID" : "MIXED";
			}
		}
		if (SETTINGS.NASA_API_KEY?.trim()) apikeys[0] = SETTINGS.NASA_API_KEY.trim();
	}
	async SAVE_SETTINGS() { if (SETTINGS.NASA_API_KEY?.trim()) apikeys[0] = SETTINGS.NASA_API_KEY.trim(); await this.saveData(SETTINGS); }
	onunload() {
		this.RUNTIME?.STYLE_ELEMENT?.remove();
		try { this.RUNTIME?.SPICETIFY_HTTP_SERVER?.close(); } catch (e) {}
	}

	triggerMusicPlayback() {
		const raw = SETTINGS.SPOTIFY_PLAYLIST_URI.trim(), m = raw.match(/open\.spotify\.com\/playlist\/([a-zA-Z0-9]+)/);
		const uri = m ? `spotify:playlist:${m[1]}` : raw;
		this.RUNTIME.SPICETIFY_PENDING_COMMAND = { ACTION: "SHUFFLE_PLAY", PLAYLIST_URI: uri, TIMESTAMP: Date.now() };
		const bridgeActive = (Date.now() - this.RUNTIME.SPICETIFY_LAST_POLL_TIMESTAMP) < 4000;
		if (!bridgeActive && uri) {
			const playUri = uri.endsWith(":play") ? uri : `${uri}:play`;
			try { require("electron").shell.openExternal(playUri); } catch (e) { window.open(playUri); }
		} else if (!bridgeActive && process.platform === "win32") {
			try { require("child_process").exec("powershell -NoProfile -Command \"$wshell = New-Object -ComObject WScript.Shell; $wshell.SendKeys([char]179)\"", () => {}); } catch (e) {}
		}
		if (SETTINGS.SPOTIFY_NOTICE_ENABLED) new Notice(bridgeActive ? "Spicetify Shuffle+ triggered!" : (uri ? "Opening Spotify Playlist." : "Playback signal sent."));
	}

	async PLUGIN_UPDATE() {
		if (this.RUNTIME.PLUGIN_RUNNING || this.RUNTIME.PLUGIN_SCAN_RUNNING) { new Notice("STAMPSTAMPSTAMP is already running."); return; }
		this.RUNTIME.PLUGIN_RUNNING = true;
		const action = this.RUNTIME.PENDING_ACTION, music = this.RUNTIME.REQUEST_MUSIC_ON_ACTION;
		this.RUNTIME.PENDING_ACTION = ""; this.RUNTIME.REQUEST_MUSIC_ON_ACTION = false;
		if (music) this.triggerMusicPlayback();

		try {
			const d = new Date(), p = (n) => String(n).padStart(2, "0");
			const Y = String(d.getFullYear()), M = p(d.getMonth() + 1), D = p(d.getDate()), H = p(d.getHours()), m = p(d.getMinutes()), s = p(d.getSeconds());
			this.RUNTIME.DATE_FOLDER = `${Y}-${M}-${D}`;
			this.RUNTIME.datetime = SETTINGS.DATETIME_FORMAT.replace("YYYY", Y).replace("MM", M).replace("DD", D).replace("HH", H).replace("mm", m).replace("ss", s);
			if (action === "PRINT_TICKET") { await this.SCAN_CHECKLIST(); if (this.RUNTIME.CURRENT_WORK_CHECKLISTS.length > 0) await this.BUILD_TICKET(); }
			else if (action === "FULL_STAMP") await this.BUILD_RECEIPT(false);
			else if (action === "QUICK_STAMP") await this.BUILD_RECEIPT(true);
		} catch (err) {
			console.error("[STAMPSTAMPSTAMP ERROR]", err); new Notice(`STAMPSTAMPSTAMP error: ${err.message}`);
		} finally { this.RUNTIME.PLUGIN_SCAN_RUNNING = false; this.RUNTIME.PLUGIN_RUNNING = false; }
	}

	async SCAN_CHECKLIST() {
		this.RUNTIME.PLUGIN_SCAN_RUNNING = true; this.RUNTIME.CURRENT_WORK_CHECKLISTS = [];
		const activeFile = this.app.workspace.getActiveFile();
		if (!activeFile || activeFile.extension !== "md") { new Notice("Open a Markdown note containing a checklist block first."); this.RUNTIME.PLUGIN_SCAN_RUNNING = false; return; }
		const cache = this.app.metadataCache.getFileCache(activeFile);
		if (!cache?.frontmatter || !Object.prototype.hasOwnProperty.call(cache.frontmatter, SETTINGS.OUTBOUND_TICKETS_PROPERTY_NAME)) {
			new Notice(`Missing frontmatter property "${SETTINGS.OUTBOUND_TICKETS_PROPERTY_NAME}" on ${activeFile.basename}.`);
			this.RUNTIME.PLUGIN_SCAN_RUNNING = false; return;
		}
		const lines = (await this.app.vault.read(activeFile)).split(/\r?\n/);
		let latestHeading = activeFile.basename, insideFence = false, block = null;

		for (let i = 0; i < lines.length; i++) {
			const line = lines[i], trimmed = line.trim();
			if (!insideFence) {
				const hm = line.match(/^#{1,6}\s+(.+?)\s*$/); if (hm) latestHeading = hm[1].trim();
				if (trimmed === SETTINGS.CHECKLIST_FENCE_TOKEN) { insideFence = true; block = { SOURCE_FILE: activeFile, CHECKLIST_HEADING: latestHeading, DESCRIPTION_LINES: [], COMMENTARY_LINES: [], TASKS: [], HAS_SEEN_ANY_TASK: false }; }
				continue;
			}
			if (trimmed === SETTINGS.CHECKLIST_FENCE_TOKEN) { insideFence = false; if (block?.TASKS.length) this.RUNTIME.CURRENT_WORK_CHECKLISTS.push(block); block = null; continue; }

			const topUnchecked = line.match(/^-\s+\[\s\]\s+(.+)$/), topChecked = line.match(/^-\s+\[[xX]\]\s+(.+)$/);
			if (topUnchecked) {
				block.HAS_SEEN_ANY_TASK = true; const children = []; let j = i + 1;
				while (j < lines.length) {
					const nl = lines[j], nt = nl.trim();
					if (nt === SETTINGS.CHECKLIST_FENCE_TOKEN || (nt.length > 0 && !/^(?:\t+| +)/.test(nl))) break;
					if (nt.length === 0) { const ab = lines[j + 1]; if (!ab || ab.trim() === SETTINGS.CHECKLIST_FENCE_TOKEN || !/^(?:\t+| +)/.test(ab)) break; j++; continue; }
					const cb = nl.match(/^(\s+)-\s+\[([ xX])\]\s+(.+)$/);
					if (cb) children.push({ RAW_LINE: nl, INDENT: cb[1], DEPTH: Math.max(1, computeIndentDepth(cb[1])), IS_CHECKBOX: true, IS_CHECKED: cb[2].toLowerCase() === "x", SUBTASK_TEXT: cb[3].trim(), LINE_NUMBER: j });
					else { const ind = (nl.match(/^(\s+)/)?.[1]) || "\t"; children.push({ RAW_LINE: nl, INDENT: ind, DEPTH: Math.max(1, computeIndentDepth(ind)), IS_CHECKBOX: false, IS_CHECKED: false, SUBTASK_TEXT: nt, LINE_NUMBER: j }); }
					j++;
				}
				block.TASKS.push({ TASK_TEXT: topUnchecked[1].trim(), LINE_NUMBER: i, CHILDREN: children }); i = j - 1;
			} else if (topChecked) {
				block.HAS_SEEN_ANY_TASK = true;
				while (i + 1 < lines.length && lines[i + 1].trim() !== SETTINGS.CHECKLIST_FENCE_TOKEN && /^(?:\t+| +)/.test(lines[i + 1])) i++;
			} else if (trimmed.length > 0) {
				if (!block.HAS_SEEN_ANY_TASK) block.DESCRIPTION_LINES.push(line); else block.COMMENTARY_LINES.push(line);
			}
		}
		if (this.RUNTIME.CURRENT_WORK_CHECKLISTS.length === 0) new Notice(`No unchecked tasks found inside any ${SETTINGS.CHECKLIST_FENCE_TOKEN} block.`);
		this.RUNTIME.PLUGIN_SCAN_RUNNING = false;
	}

	async BUILD_TICKET() {
		const candidates = [];
		for (const block of this.RUNTIME.CURRENT_WORK_CHECKLISTS) for (const task of block.TASKS) candidates.push({ block, task });
		if (candidates.length === 0) { new Notice("All checklist tasks are already completed!"); return; }
		const chosen = SETTINGS.TICKET_SELECTION_MODE === "TOP_TO_BOTTOM" ? candidates[0] : candidates[Math.floor(Math.random() * candidates.length)];
		const { SOURCE_FILE, CHECKLIST_HEADING, DESCRIPTION_LINES, COMMENTARY_LINES } = chosen.block, chosenTask = chosen.task;
		const desc = DESCRIPTION_LINES.join("\n").trim(), comm = COMMENTARY_LINES.join("\n").trim();
		const safeH = sanitizePathSegment(CHECKLIST_HEADING, 40) || "CHECKLIST", safeT = sanitizePathSegment(chosenTask.TASK_TEXT, 50) || "TASK";

		const seedHash = computeSeedHash(`${SOURCE_FILE.path}|${CHECKLIST_HEADING}|${chosenTask.TASK_TEXT}|${this.RUNTIME.datetime}|${Date.now()}`);
		const { theme, barcodeItems, seedLabel, markdownHtml } = buildThemeAndBarcode(seedHash);
		const targetFolder = normalizePath(`${SETTINGS.TICKETS_DIRECTORY}/${this.RUNTIME.DATE_FOLDER}/${safeH}`);
		await ensureVaultFolder(this.app.vault, targetFolder);

		const ticketBase = `TICKET - ${safeH} - ${safeT} - ${this.RUNTIME.datetime}`;
		const ticketPath = normalizePath(`${targetFolder}/${ticketBase}.md`), ticketPngPath = normalizePath(`${targetFolder}/${ticketBase} - TICKET_PAPER.png`);
		const bodyLines = ["# TICKET", `Checklist: [[${SOURCE_FILE.basename}#${CHECKLIST_HEADING}|[ ${SOURCE_FILE.basename} ] # ${CHECKLIST_HEADING}]]`];
		if (desc) bodyLines.push("", desc);
		bodyLines.push("", `- [ ] ${chosenTask.TASK_TEXT}`);
		for (const child of chosenTask.CHILDREN) bodyLines.push(child.RAW_LINE);
		if (comm) bodyLines.push("", comm);
		bodyLines.push("", "---", markdownHtml);

		const yamlLines = ["---", `STAMP_SEED: ${seedHash}`];
		if (SETTINGS.STAMPED_COMPLETION_PROPERTY_NAME.trim()) yamlLines.push(`${SETTINGS.STAMPED_COMPLETION_PROPERTY_NAME.trim()}:`, "  - UNSTAMPED");
		yamlLines.push("---");

		const ticketFile = await createNoteWithOptionalTemplate(this.app, ticketPath, yamlLines.join("\n") + "\n", bodyLines.join("\n"), SETTINGS.TICKET_TEMPLATE_PATH);
		if (!ticketFile) return;

		const srcCache = this.app.metadataCache.getFileCache(SOURCE_FILE);
		const existingTickets = Array.isArray(srcCache?.frontmatter?.[SETTINGS.OUTBOUND_TICKETS_PROPERTY_NAME]) ? [...srcCache.frontmatter[SETTINGS.OUTBOUND_TICKETS_PROPERTY_NAME]] : [];
		const ticketLink = `[[${ticketFile.basename}]]`;
		await waitForMetadataCache(this.app, ticketFile);
		await this.app.fileManager.processFrontMatter(ticketFile, (fm) => {
			fm.STAMP_SEED = seedHash;
			const sp = SETTINGS.STAMPED_COMPLETION_PROPERTY_NAME.trim(); if (sp && !Array.isArray(fm[sp])) fm[sp] = ["UNSTAMPED"];
			for (const prop of SETTINGS.TICKET_LINK_PROPERTY) { if (!Array.isArray(fm[prop])) fm[prop] = []; for (const s of existingTickets) if (s !== ticketLink && !fm[prop].includes(s)) fm[prop].push(s); }
		});
		await syncSiblingFrontmatter(this.app, SOURCE_FILE, ticketFile, existingTickets, SETTINGS.TICKET_LINK_PROPERTY);
		await this.app.fileManager.processFrontMatter(SOURCE_FILE, (fm) => {
			if (!Array.isArray(fm[SETTINGS.OUTBOUND_TICKETS_PROPERTY_NAME])) fm[SETTINGS.OUTBOUND_TICKETS_PROPERTY_NAME] = [];
			if (!fm[SETTINGS.OUTBOUND_TICKETS_PROPERTY_NAME].includes(ticketLink)) fm[SETTINGS.OUTBOUND_TICKETS_PROPERTY_NAME].push(ticketLink);
		});
		await this.app.workspace.getLeaf(false).openFile(ticketFile);

		const previewEntries = [
			{ TEXT: `ORDER TICKET // ${CHECKLIST_HEADING.toUpperCase()}`, DEPTH: 0 },
			{ TEXT: `DATE: ${this.RUNTIME.datetime}`, DEPTH: 0 },
			{ TEXT: `SOURCE: [ ${SOURCE_FILE.basename} ] # ${CHECKLIST_HEADING}`, DEPTH: 0 },
			{ TEXT: "--------------------------------", DEPTH: 0 },
			{ TEXT: `[ ] ${chosenTask.TASK_TEXT}`, DEPTH: 0 }
		];
		for (const c of chosenTask.CHILDREN) previewEntries.push({ TEXT: `${c.IS_CHECKBOX ? (c.IS_CHECKED ? "[x] " : "[ ] ") : ""}${c.SUBTASK_TEXT}`, DEPTH: c.DEPTH });
		if (desc) previewEntries.push({ TEXT: "--------------------------------", DEPTH: 0 }, { TEXT: desc, DEPTH: 0 });
		if (comm) previewEntries.push({ TEXT: `NOTE: ${comm}`, DEPTH: 0 });
		previewEntries.push({ TEXT: "--------------------------------", DEPTH: 0 });

		const ticketPayload = {
			SEED_HASH: seedHash, SOURCE_FILE, PAPER_THEME: theme, CHECKLIST_HEADING, TASK_TEXT: chosenTask.TASK_TEXT,
			CHILDREN: chosenTask.CHILDREN, PREVIEW_ENTRIES: previewEntries, PREVIEW_LINES: previewEntries.map((e) => e.TEXT),
			BARCODE_ITEMS: barcodeItems, BARCODE_SEED_LABEL: seedLabel, FINAL_PAPER_PNG_BYTES: null
		};
		await new Promise((res) => new STAMP_MODAL(this.app, this, "TICKET_PRINT", ticketPayload, res).open());
		if (ticketPayload.FINAL_PAPER_PNG_BYTES) {
			await writeVaultBinary(this.app.vault, ticketPngPath, ticketPayload.FINAL_PAPER_PNG_BYTES);
			await this.app.vault.modify(ticketFile, `${(await this.app.vault.read(ticketFile)).trimEnd()}\n\n![[${ticketPngPath}]]\n`);
		}
	}

	async BUILD_RECEIPT(IS_QUICK_MODE) {
		let ticketFile = this.app.workspace.getActiveFile(), valid = false;
		if (ticketFile?.extension === "md") {
			const cache = this.app.metadataCache.getFileCache(ticketFile);
			if (ticketFile.path.startsWith(normalizePath(SETTINGS.TICKETS_DIRECTORY) + "/") && cache?.frontmatter?.STAMP_SEED !== undefined) {
				const st = cache.frontmatter[SETTINGS.STAMPED_COMPLETION_PROPERTY_NAME];
				if (!(Array.isArray(st) && st.includes(SETTINGS.STAMPED_PROPERTY_VALUE))) valid = true;
			}
		}
		if (!valid) {
			new Notice("Select an unfinished ticket to stamp.");
			ticketFile = await new Promise((res) => new TICKET_PICKER_MODAL(this.app, this, res).open());
			if (!ticketFile) return;
		}
		const ticketCache = this.app.metadataCache.getFileCache(ticketFile);
		const lines = (await this.app.vault.read(ticketFile)).replace(/^---[\s\S]*?---\s*/m, "").split(/\r?\n/);
		let sourceName = "", heading = "", clIdx = -1, mainTaskText = "", mtIdx = -1;
		const children = [], descParts = [], commentParts = [];

		for (let i = 0; i < lines.length; i++) {
			const line = lines[i], tr = line.trim();
			if (tr === "---") break;
			const lm = line.match(/Checklist:\s*\[\[([^#|\]]+)#([^|\]]+)/);
			if (lm) { sourceName = lm[1].trim(); heading = lm[2].trim(); clIdx = i; continue; }
			const tm = line.match(/^-\s+\[[ xX]\]\s+(.+)$/);
			if (tm && mtIdx === -1) { mainTaskText = tm[1].trim(); mtIdx = i; continue; }
			if (mtIdx >= 0 && /^(?:\t+| +)/.test(line)) {
				const cb = line.match(/^(\s+)-\s+\[([ xX])\]\s+(.+)$/);
				if (cb) children.push({ RAW_LINE: line, INDENT: cb[1], DEPTH: Math.max(1, computeIndentDepth(cb[1])), IS_CHECKBOX: true, IS_CHECKED: cb[2].toLowerCase() === "x", SUBTASK_TEXT: cb[3].trim() });
				else if (tr.length > 0) { const ind = (line.match(/^(\s+)/)?.[1]) || "\t"; children.push({ RAW_LINE: line, INDENT: ind, DEPTH: Math.max(1, computeIndentDepth(ind)), IS_CHECKBOX: false, IS_CHECKED: false, SUBTASK_TEXT: tr }); }
				continue;
			}
			if (clIdx >= 0 && tr.length > 0 && !tr.startsWith("#")) { if (mtIdx === -1) descParts.push(line); else commentParts.push(line); }
		}
		if (!sourceName || !mainTaskText) { new Notice("Could not parse Checklist link or Task from Ticket body."); return; }
		const sourceFile = this.app.metadataCache.getFirstLinkpathDest(sourceName, ticketFile.path);
		if (!sourceFile) { new Notice(`Checklist source note not found: ${sourceName}`); return; }
		const srcCache = this.app.metadataCache.getFileCache(sourceFile);
		if (!srcCache?.frontmatter || !Object.prototype.hasOwnProperty.call(srcCache.frontmatter, SETTINGS.OUTBOUND_RECEIPTS_PROPERTY_NAME)) {
			new Notice(`Missing frontmatter property "${SETTINGS.OUTBOUND_RECEIPTS_PROPERTY_NAME}" on ${sourceFile.basename}.`); return;
		}
		const seedHash = Number.isFinite(Number(ticketCache?.frontmatter?.STAMP_SEED)) ? (Number(ticketCache.frontmatter.STAMP_SEED) >>> 0) : 2166136261;
		const dm = ticketFile.basename.match(/(\d{4}-\d{2}-\d{2}[_-]\d{2}-\d{2}-\d{2})$/);
		const ticketDate = dm ? dm[1] : (ticketFile.stat?.ctime ? new Date(ticketFile.stat.ctime).toISOString().slice(0, 19).replace("T", "_").replace(/:/g, "-") : "");

		this.RUNTIME.ACTIVE_RECEIPT_PAYLOAD = {
			IS_QUICK_MODE, SEED_HASH: seedHash, TICKET_FILE: ticketFile, TICKET_NAME: ticketFile.basename, TICKET_DATE: ticketDate,
			SOURCE_FILE: sourceFile, CHECKLIST_HEADING: heading, TASK_TEXT: mainTaskText, CHILDREN: children,
			DESCRIPTION_TEXT: descParts.join("\n").trim(), COMMENTARY_TEXT: commentParts.join("\n").trim(),
			PAPER_THEME: null, ROUND_STAMP_PNG_BYTES: null, WORD_STAMP_IMAGES: [], FINAL_PAPER_PNG_BYTES: null,
			FINAL_VIDEO_OBJ: null, STAMP_SHAPE_STYLE: "PENTAGRAM_CIRCLE", BARCODE_ITEMS: [], BARCODE_SEED_LABEL: "",
			BARCODE_MARKDOWN_HTML: "", RARITY_TIER: "STANDARD ISSUE", SYNTH_GENRE: "ELEMENTAL_DSP",
			SERIAL_NUMBER: String(seedHash).padStart(10, "0"), SLOT_OUTCOME: [], MAIN_REWARD_TEXT: "", SUBTASK_REWARDS: [],
			SELECTED_IMAGE_VAULT_PATH: "", SELECTED_IMAGE_SOURCE_URL: "", SELECTED_IMAGE_TITLE: "",
			IMAGE_LUMINANCE: null, SOUND_WAV_BYTES: null, AUDIO_SAMPLES: null
		};
		await this.STAMP_RECEIPT();
	}

	async loadReceiptImage(nextRnd, payload) {
		const localImgs = this.app.vault.getFiles().filter((f) => f.path.startsWith(normalizePath(SETTINGS.IMAGES_DIRECTORY) + "/") && ["jpg", "jpeg", "png", "webp"].includes(f.extension.toLowerCase()));
		let imgBytes = null, mime = "image/jpeg", vaultPath = "";
		if (SETTINGS.NASA_ENABLED && (localImgs.length === 0 || nextRnd() < 0.5)) {
			try {
				const apod = await requestUrl({ url: `https://science.nasa.gov/wp-json/wp/v2/apod-basic?per_page=10&page=${1 + Math.floor(nextRnd() * 60)}&api_key=${encodeURIComponent(apikeys[0])}` });
				const valid = (Array.isArray(apod.json) ? apod.json : [apod.json]).filter((e) => e?.media_type === "image" && /\.(jpe?g|png|webp|gif)(\?.*)?$/i.test(e.hdurl || e.url || ""));
				const pick = valid.length > 0 ? valid[Math.floor(nextRnd() * valid.length)] : null;
				const url = pick ? (/\.(jpe?g|png|webp|gif)/i.test(pick.hdurl || "") ? pick.hdurl : pick.url) : "";
				if (url && !url.toLowerCase().includes("nasa_logo")) {
					const dl = await requestUrl({ url });
					imgBytes = new Uint8Array(dl.arrayBuffer);
					await ensureVaultFolder(this.app.vault, SETTINGS.NASA_DIRECTORY);
					vaultPath = normalizePath(`${SETTINGS.NASA_DIRECTORY}/NASA - ${sanitizePathSegment(pick.title || "SPACE", 40)} - ${this.RUNTIME.datetime}.jpg`);
					payload.SELECTED_IMAGE_TITLE = pick.title || "NASA APOD";
					payload.SELECTED_IMAGE_SOURCE_URL = pick.url && !/\.(jpe?g|png|webp)/i.test(pick.url) ? pick.url : "https://apod.nasa.gov/apod/astropix.html";
					await writeVaultBinary(this.app.vault, vaultPath, imgBytes);
				}
			} catch (e) {}
		}
		if (!imgBytes && localImgs.length > 0) {
			const picked = localImgs[Math.floor(nextRnd() * localImgs.length)];
			imgBytes = new Uint8Array(await this.app.vault.readBinary(picked)); vaultPath = picked.path;
			if (picked.extension.toLowerCase() === "png") mime = "image/png"; else if (picked.extension.toLowerCase() === "webp") mime = "image/webp";
		}
		payload.SELECTED_IMAGE_VAULT_PATH = vaultPath;
		if (imgBytes) {
			const objUrl = URL.createObjectURL(new Blob([imgBytes], { type: mime }));
			try {
				const imgEl = await new Promise((res, rej) => { const el = new Image(); el.onload = () => res(el); el.onerror = rej; el.src = objUrl; });
				const cols = 80, rows = 50, sc = document.createElement("canvas"); sc.width = cols; sc.height = rows;
				sc.getContext("2d").drawImage(imgEl, 0, 0, cols, rows);
				const px = sc.getContext("2d").getImageData(0, 0, cols, rows).data, lum = new Float32Array(cols * rows);
				for (let i = 0; i < cols * rows; i++) lum[i] = (0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]) / 255;
				payload.IMAGE_LUMINANCE = { cols, rows, data: lum };
			} catch (e) {} finally { URL.revokeObjectURL(objUrl); }
		}
	}

	async collectRewardQuotes(nextRnd, count) {
		const pdfPaths = [];
		if (SETTINGS.USE_BOOKS_QUOTES && SETTINGS.BOOKS_DIRECTORY.trim()) {
			try {
				const q = [SETTINGS.BOOKS_DIRECTORY.trim()];
				while (q.length > 0) {
					const d = q.shift(); if (!FILE_SYSTEM.existsSync(d)) continue;
					for (const e of FILE_SYSTEM.readdirSync(d, { withFileTypes: true })) {
						const fp = PATH_MODULE.join(d, e.name);
						if (e.isDirectory()) q.push(fp); else if (e.isFile() && e.name.toLowerCase().endsWith(".pdf")) pdfPaths.push(fp);
					}
				}
			} catch (e) {}
		}
		const vaultFiles = [];
		if (SETTINGS.USE_VAULT_QUOTES) {
			let pfx = normalizePath(SETTINGS.VAULT_QUOTES_DIRECTORY.trim()); pfx = (pfx === "/" || pfx === "") ? "" : `${pfx}/`;
			for (const mf of this.app.vault.getMarkdownFiles()) if (!pfx || mf.path.startsWith(pfx)) vaultFiles.push(mf);
		}
		const rewards = [];
		for (let i = 0; i < count; i++) {
			const sources = [];
			if (SETTINGS.USE_BOOKS_QUOTES && pdfPaths.length) sources.push("BOOK_PDF");
			if (SETTINGS.USE_VAULT_QUOTES && vaultFiles.length) sources.push("VAULT_QUOTE");
			if (SETTINGS.USE_RANDOM_FACT_API) sources.push("FACT_API");
			for (let k = sources.length - 1; k > 0; k--) { const j = Math.floor(nextRnd() * (k + 1)); [sources[k], sources[j]] = [sources[j], sources[k]]; }

			let reward = "";
			for (const src of sources) {
				if (reward) break;
				if (src === "BOOK_PDF") {
					try {
						const fp = pdfPaths[Math.floor(nextRnd() * pdfPaths.length)], doc = await getDocumentProxy(new Uint8Array(FILE_SYSTEM.readFileSync(fp)));
						if (doc.numPages > 0) {
							const pn = 1 + Math.floor(nextRnd() * doc.numPages), page = await doc.getPage(pn), tc = await page.getTextContent();
							const raw = tc.items.map((it) => (it?.str || "") + (it?.hasEOL ? "\n" : " ")).join(""); page.cleanup(); await doc.destroy();
							const prose = raw.replace(/-\s*\r?\n\s*/g, "").replace(/\s+/g, " ").trim();
							const sents = prose.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.split(/\s+/).length > 3);
							const bname = PATH_MODULE.basename(fp, ".pdf");
							if (sents.length > 0) {
								const si = Math.floor(nextRnd() * sents.length), tgt = 700 + Math.floor(nextRnd() * 500);
								let ex = ""; for (let c = si; c < sents.length; c++) { const cd = ex ? `${ex} ${sents[c]}` : sents[c]; if (ex && cd.length > tgt) break; ex = cd; }
								reward = `[${bname} | Page ${pn}]: "${ex}"`;
							} else if (prose.length > 20) reward = `[${bname} | Page ${pn}]: "${prose}"`;
						}
					} catch (e) {}
				} else if (src === "VAULT_QUOTE") {
					try {
						const note = vaultFiles[Math.floor(nextRnd() * vaultFiles.length)];
						const body = (await this.app.vault.cachedRead(note))
							.replace(/^---[\s\S]*?---\s*/m, "").replace(/```[\s\S]*?```/g, "")
							.replace(/---STAMPSTAMPSTAMP---[\s\S]*?---STAMPSTAMPSTAMP---/g, "").replace(/^.*---STAMPSTAMPSTAMP---.*$/gm, "").replace(/^\s*-\s*\[[ xX]\].*$/gm, "");
						const valid = body.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#")).join(" ").split(/(?<=[.!?])\s+/).map((s) => s.replace(/\s+/g, " ").trim()).filter((s) => s.split(/\s+/).length > 3);
						if (valid.length > 0) reward = `[Vault Note: [[${note.basename}]]]: "${valid[Math.floor(nextRnd() * valid.length)]}"`;
					} catch (e) {}
				} else if (src === "FACT_API") {
					try { const res = await requestUrl({ url: "https://uselessfacts.jsph.pl/api/v2/facts/random?language=en" }); if (res.json?.text) reward = `[Random Fact]: ${res.json.text}`; } catch (e) {}
				}
			}
			rewards.push(reward || "[Local Stamp Note]: Contract verified and closed cleanly.");
		}
		return rewards;
	}

	async STAMP_RECEIPT() {
		const payload = this.RUNTIME.ACTIVE_RECEIPT_PAYLOAD;
		if (!payload) return;
		const { theme, barcodeItems, seedLabel, markdownHtml, nextPrng } = buildThemeAndBarcode(payload.SEED_HASH);
		payload.PAPER_THEME = theme; payload.BARCODE_ITEMS = barcodeItems; payload.BARCODE_SEED_LABEL = seedLabel; payload.BARCODE_MARKDOWN_HTML = markdownHtml;

		await this.loadReceiptImage(nextPrng, payload);
		const uncheckedCount = payload.CHILDREN.filter((c) => c.IS_CHECKBOX && !c.IS_CHECKED).length;
		// Collect a reward for the main task plus every checkbox subtask (1-to-1 index alignment)
		const ALL_CHECKBOXES = payload.CHILDREN.filter((c) => c.IS_CHECKBOX);
		const rewards = await this.collectRewardQuotes(nextPrng, 1 + ALL_CHECKBOXES.length);
		payload.MAIN_REWARD_TEXT = rewards[0];
		payload.SUBTASK_REWARDS = rewards.slice(1);

		// Steep rarity curve for 1..100 stamps (1-3 stamps common, 20-100 stamps very rare)
		const stampMix = getVisualMixProfile(payload.SEED_HASH);
		const STAMP_COUNT_ROLL = nextPrng();
		const STAMP_COUNT = stampMix.MODE === "HYPER_VIVID"
			? (1 + Math.floor(Math.pow(STAMP_COUNT_ROLL, 7.0) * 99))
			: (stampMix.STAMP_STYLE === "HYPER" ? (1 + Math.floor(STAMP_COUNT_ROLL * 3)) : 1);
		payload.STAMP_COUNT = STAMP_COUNT;

		const artProbe = renderBackgroundArtwork(160, 120, payload.SEED_HASH, theme, { maxFrames: 60, taskText: payload.TASK_TEXT });
		const tiers = SEEDS.STAMP_ART_COMPONENTS.RARITY_TIERS;

		// Combine style layers + log stamp count so Common tiers (~58%) and Precious tiers (~25%) dominate before Mythic
		const LAYER_FACTOR = (artProbe.layerCount - 1) / 6;
		const STAMP_FACTOR = Math.log(STAMP_COUNT) / Math.log(100);
		const COMBINED_RARITY_PROGRESS = Math.min(1, LAYER_FACTOR * 0.55 + STAMP_FACTOR * 0.45);
		let tierIdx = 0;
		if (COMBINED_RARITY_PROGRESS < 0.22) {
			tierIdx = Math.floor(nextPrng() * 5);
		} else if (COMBINED_RARITY_PROGRESS < 0.44) {
			tierIdx = 5 + Math.floor(nextPrng() * 5);
		} else if (COMBINED_RARITY_PROGRESS < 0.68) {
			const MID_END = Math.min(tiers.length, 34);
			tierIdx = 10 + Math.floor(nextPrng() * Math.max(1, MID_END - 10));
		} else {
			const HIGH_START = Math.min(tiers.length - 1, 34);
			tierIdx = HIGH_START + Math.floor(nextPrng() * Math.max(1, tiers.length - HIGH_START));
		}
		payload.RARITY_TIER = `${tiers[tierIdx]} (${STAMP_COUNT}x)`;

		const audioTrack = buildModularAudioTrack(payload.SEED_HASH, `${payload.CHECKLIST_HEADING} ${payload.TASK_TEXT} ${payload.MAIN_REWARD_TEXT}`, Math.min(8, Math.max(2, artProbe.layerCount + 1)), 2.85, 44100, theme.MASTER_ELEMENT);
		payload.AUDIO_SAMPLES = audioTrack.samples; payload.SOUND_WAV_BYTES = audioTrack.wavBytes; payload.SYNTH_GENRE = `${theme.MASTER_ELEMENT} // ${audioTrack.activeStems.join(" + ")}`;

		const ph = SEEDS.STAMP_PHRASE_LIST;
		payload.SLOT_OUTCOME = [ph.OPENERS[Math.floor(nextPrng() * ph.OPENERS.length)], ph.SUBJECTS[Math.floor(nextPrng() * ph.SUBJECTS.length)], ph.ENDINGS[Math.floor(nextPrng() * ph.ENDINGS.length)]];
		payload.WORD_STAMP_IMAGES = await buildWordStampImages(payload, theme, nextPrng, this.RUNTIME.datetime);
		if (payload.WORD_STAMP_IMAGES[0]) { payload.ROUND_STAMP_PNG_BYTES = payload.WORD_STAMP_IMAGES[0].PNG_BYTES; payload.STAMP_SHAPE_STYLE = payload.WORD_STAMP_IMAGES[0].SHAPE_STYLE; }
		if (payload.WORD_STAMP_IMAGES[0]) { payload.ROUND_STAMP_PNG_BYTES = payload.WORD_STAMP_IMAGES[0].PNG_BYTES; payload.STAMP_SHAPE_STYLE = payload.WORD_STAMP_IMAGES[0].SHAPE_STYLE; }

		const shouldCommit = await new Promise((res) => new STAMP_MODAL(this.app, this, "RECEIPT_STAMP", payload, res).open());
		if (shouldCommit) await this.SAVE_RECEIPT();
		else { this.RUNTIME.ACTIVE_RECEIPT_PAYLOAD = null; new Notice("Stamping cancelled."); }
	}

	async SAVE_RECEIPT() {
		const payload = this.RUNTIME.ACTIVE_RECEIPT_PAYLOAD;
		if (!payload) return;
		const safeH = sanitizePathSegment(payload.CHECKLIST_HEADING, 40) || "CHECKLIST", safeT = sanitizePathSegment(payload.TASK_TEXT, 50) || "TASK";
		const receiptsFolder = normalizePath(`${SETTINGS.RECEIPTS_DIRECTORY}/${this.RUNTIME.DATE_FOLDER}/${safeH}`);
		await ensureVaultFolder(this.app.vault, receiptsFolder);
		const ticketDir = payload.TICKET_FILE.parent?.path || normalizePath(`${SETTINGS.TICKETS_DIRECTORY}/${this.RUNTIME.DATE_FOLDER}/${safeH}`);
		await ensureVaultFolder(this.app.vault, ticketDir);

		const receiptBase = `RECEIPT - ${safeH} - ${safeT} - ${this.RUNTIME.datetime}`;
		const receiptPath = normalizePath(`${receiptsFolder}/${receiptBase}.md`);
		const receiptPngPath = normalizePath(`${receiptsFolder}/${receiptBase} - PAPER.png`);
		const audioPath = normalizePath(`${receiptsFolder}/${receiptBase}.wav`);
		const ticketStampPath = normalizePath(`${ticketDir}/${sanitizePathSegment(payload.TICKET_FILE.basename, 120)} - STAMP.png`);

		let savedVideoPath = "";
		if (payload.FINAL_VIDEO_OBJ?.bytes) {
			savedVideoPath = normalizePath(`${receiptsFolder}/${receiptBase}.${payload.FINAL_VIDEO_OBJ.ext}`);
			await writeVaultBinary(this.app.vault, savedVideoPath, payload.FINAL_VIDEO_OBJ.bytes);
		} else {
			if (payload.FINAL_PAPER_PNG_BYTES) await writeVaultBinary(this.app.vault, receiptPngPath, payload.FINAL_PAPER_PNG_BYTES);
			if (payload.SOUND_WAV_BYTES) await writeVaultBinary(this.app.vault, audioPath, payload.SOUND_WAV_BYTES);
		}
		if (payload.ROUND_STAMP_PNG_BYTES) await writeVaultBinary(this.app.vault, ticketStampPath, payload.ROUND_STAMP_PNG_BYTES);

		const bodyLines = ["# RECEIPT", `Checklist: [[${payload.SOURCE_FILE.basename}#${payload.CHECKLIST_HEADING}|[ ${payload.SOURCE_FILE.basename} ] # ${payload.CHECKLIST_HEADING}]]`];
		if (SETTINGS.ENABLE_RECEIPT_TO_TICKET_BODY_BACKLINK) bodyLines.push(`Ticket: [[${payload.TICKET_FILE.basename}]]`);
		if (payload.DESCRIPTION_TEXT) bodyLines.push("", payload.DESCRIPTION_TEXT);
		bodyLines.push("", `- [x] ${payload.TASK_TEXT}`);
		for (const c of payload.CHILDREN) bodyLines.push(c.IS_CHECKBOX ? `${c.INDENT}- [x] ${c.SUBTASK_TEXT}` : c.RAW_LINE);
		if (payload.COMMENTARY_TEXT) bodyLines.push("", payload.COMMENTARY_TEXT);
		bodyLines.push("", "## STAMP");
		if (savedVideoPath) bodyLines.push(`![[${savedVideoPath}]]`);
		else { if (payload.FINAL_PAPER_PNG_BYTES) bodyLines.push(`![[${receiptPngPath}]]`); if (payload.SOUND_WAV_BYTES) bodyLines.push(`![[${audioPath}]]`); }

		bodyLines.push("", `**Tier:** ${payload.RARITY_TIER} | **Shape:** ${payload.STAMP_SHAPE_STYLE} | **Stems:** ${payload.SYNTH_GENRE}`);
		if (payload.MAIN_REWARD_TEXT) bodyLines.push("", `**Reward:** ${payload.MAIN_REWARD_TEXT}`);
		const cbList = (payload.CHILDREN || []).filter((c) => c.IS_CHECKBOX);
		for (let i = 0; i < cbList.length; i++) {
			if (!payload.SUBTASK_REWARDS || !payload.SUBTASK_REWARDS[i]) continue;
			const label = cbList[i].SUBTASK_TEXT ? `**${cbList[i].SUBTASK_TEXT}**` : `Subtask ${i + 1}`;
			bodyLines.push(`- ${label}: ${payload.SUBTASK_REWARDS[i]}`);
		}
		if (payload.SELECTED_IMAGE_VAULT_PATH) {
			bodyLines.push("", `![[${payload.SELECTED_IMAGE_VAULT_PATH}]]`);
			if (payload.SELECTED_IMAGE_SOURCE_URL) bodyLines.push(`**Image Source:** [${payload.SELECTED_IMAGE_TITLE || "NASA Source Page"}](${payload.SELECTED_IMAGE_SOURCE_URL})`);
		}
		bodyLines.push("", "---", payload.BARCODE_MARKDOWN_HTML);

		const yamlLines = ["---", `STAMP_SEED: ${payload.SEED_HASH}`];
		if (SETTINGS.STAMPED_COMPLETION_PROPERTY_NAME.trim()) yamlLines.push(`${SETTINGS.STAMPED_COMPLETION_PROPERTY_NAME.trim()}:`, `  - ${SETTINGS.STAMPED_PROPERTY_VALUE}`);
		yamlLines.push("---");

		const receiptFile = await createNoteWithOptionalTemplate(this.app, receiptPath, yamlLines.join("\n") + "\n", bodyLines.join("\n"), SETTINGS.RECEIPT_TEMPLATE_PATH);
		if (!receiptFile) return;

		await waitForMetadataCache(this.app, receiptFile);
		const srcCache = this.app.metadataCache.getFileCache(payload.SOURCE_FILE);
		const existingRec = Array.isArray(srcCache?.frontmatter?.[SETTINGS.OUTBOUND_RECEIPTS_PROPERTY_NAME]) ? [...srcCache.frontmatter[SETTINGS.OUTBOUND_RECEIPTS_PROPERTY_NAME]] : [];
		const recLink = `[[${receiptFile.basename}]]`, tktLink = `[[${payload.TICKET_FILE.basename}]]`;

		await this.app.fileManager.processFrontMatter(receiptFile, (fm) => {
			fm.STAMP_SEED = payload.SEED_HASH;
			const sp = SETTINGS.STAMPED_COMPLETION_PROPERTY_NAME.trim(); if (sp) fm[sp] = [SETTINGS.STAMPED_PROPERTY_VALUE];
			const bp = SETTINGS.RECEIPT_TO_TICKET_FRONTMATTER_PROPERTY.trim();
			if (bp) { if (!Array.isArray(fm[bp])) fm[bp] = []; if (!fm[bp].includes(tktLink)) fm[bp].push(tktLink); }
			for (const p of SETTINGS.RECIEPT_LINK_PROPERTY) {
				if (!Array.isArray(fm[p])) fm[p] = []; if (!fm[p].includes(tktLink)) fm[p].push(tktLink);
				for (const s of existingRec) if (s !== recLink && !fm[p].includes(s)) fm[p].push(s);
			}
		});
		await syncSiblingFrontmatter(this.app, payload.SOURCE_FILE, receiptFile, existingRec, SETTINGS.RECIEPT_LINK_PROPERTY);

		let ticketBody = (await this.app.vault.read(payload.TICKET_FILE)).replace(/^(\s*)-\s+\[\s\]\s+/gm, "$1- [x] ");
		if (SETTINGS.ENABLE_TICKET_TO_RECEIPT_BODY_BACKLINK) ticketBody = `${ticketBody.trimEnd()}\n\nReceipt: ${recLink}`;
		if (payload.ROUND_STAMP_PNG_BYTES) ticketBody = `${ticketBody.trimEnd()}\n\n![[${ticketStampPath}|220]]\n`;
		await this.app.vault.modify(payload.TICKET_FILE, ticketBody);

		await this.app.fileManager.processFrontMatter(payload.TICKET_FILE, (fm) => {
			const sp = SETTINGS.STAMPED_COMPLETION_PROPERTY_NAME.trim();
			if (sp) { const a = Array.isArray(fm[sp]) ? fm[sp].filter((v) => v !== "UNSTAMPED") : []; if (!a.includes(SETTINGS.STAMPED_PROPERTY_VALUE)) a.push(SETTINGS.STAMPED_PROPERTY_VALUE); fm[sp] = a; }
			const ip = SETTINGS.TICKET_TO_RECEIPT_FRONTMATTER_PROPERTY.trim();
			if (ip) { if (!Array.isArray(fm[ip])) fm[ip] = []; if (!fm[ip].includes(recLink)) fm[ip].push(recLink); }
			for (const p of SETTINGS.TICKET_LINK_PROPERTY) { if (!Array.isArray(fm[p])) fm[p] = []; if (!fm[p].includes(recLink)) fm[p].push(recLink); }
		});
		await this.app.fileManager.processFrontMatter(payload.SOURCE_FILE, (fm) => {
			if (!Array.isArray(fm[SETTINGS.OUTBOUND_RECEIPTS_PROPERTY_NAME])) fm[SETTINGS.OUTBOUND_RECEIPTS_PROPERTY_NAME] = [];
			if (!fm[SETTINGS.OUTBOUND_RECEIPTS_PROPERTY_NAME].includes(recLink)) fm[SETTINGS.OUTBOUND_RECEIPTS_PROPERTY_NAME].push(recLink);
		});

		const srcLines = (await this.app.vault.read(payload.SOURCE_FILE)).split(/\r?\n/);
		let ml = srcLines.findIndex((l) => /^-\s+\[\s\]\s+/.test(l) && l.replace(/^-\s+\[\s\]\s+/, "").trim() === payload.TASK_TEXT);
		if (ml < 0) ml = srcLines.findIndex((l) => /^-\s+\[\s\]\s+/.test(l) && l.includes(payload.TASK_TEXT));
		if (ml >= 0) {
			srcLines[ml] = `${srcLines[ml].replace(/^-\s+\[\s\]\s+/, "- [x] ")} ${recLink}`;
			for (let k = ml + 1; k < srcLines.length; k++) {
				const l = srcLines[k];
				if (/^(?:\t+| +)/.test(l)) srcLines[k] = l.replace(/^(\s*)-\s+\[\s\]\s+/, "$1- [x] ");
				else if (l.trim().length === 0 && srcLines[k + 1] && /^(?:\t+| +)/.test(srcLines[k + 1])) continue;
				else break;
			}
			await this.app.vault.modify(payload.SOURCE_FILE, srcLines.join("\n"));
		}

		if (!payload.IS_QUICK_MODE) await this.app.workspace.getLeaf(false).openFile(receiptFile);
		new Notice(`Receipt saved: ${receiptFile.basename}`);
		this.RUNTIME.ACTIVE_RECEIPT_PAYLOAD = null;
	}
}

// ============================================================================
// PERSISTENT PAPER MODAL, PICKER & SETTINGS TAB
// ============================================================================

class STAMP_MODAL extends Modal {
	constructor(app, plugin, mode, payload, onComplete) {
		super(app);
		this.PARENT_PLUGIN = plugin; this.MODE = mode; this.PAYLOAD_DATA = payload; this.ON_COMPLETE_CALLBACK = onComplete;
		this.AUDIO_CONTEXT = null; this.MASTER_GAIN_NODE = null; this.ACTIVE_TIMERS = []; this.ACTIVE_INTERVALS = [];
		this.CHARGE_OSCILLATOR = null; this.WORD_STAMP_URLS = [];
		this.IS_COMPLETED = false; this.IS_WINDOW_FOCUSED = true;
	}
	scheduleTimeout(fn, ms) { const id = setTimeout(fn, ms); this.ACTIVE_TIMERS.push(id); return id; }
	typewriteText(el, fullText, totalMs, onChar) {
		return new Promise((res) => {
			if (!fullText) { el.textContent = ""; res(); return; }
			const srcPath = this.PAYLOAD_DATA.SOURCE_FILE?.path || "", quick = !!this.PAYLOAD_DATA.IS_QUICK_MODE;
			const delay = Math.max(2, Math.min(24, Math.floor(totalMs / Math.max(1, fullText.length)))), stepSz = quick && fullText.length > 36 ? 4 : 1;
			let cur = 0;
			const step = () => {
				if (cur < fullText.length) {
					cur = Math.min(fullText.length, cur + stepSz);
					const oi = fullText.lastIndexOf("[[", cur - 1), ci = fullText.lastIndexOf("]]", cur - 1);
					if (oi > ci) { const ei = fullText.indexOf("]]", oi + 2); if (ei !== -1) cur = ei + 2; }
					appendWikilinkText(this.app, el, fullText.slice(0, cur), srcPath);
					if (onChar) onChar(); this.scheduleTimeout(step, delay);
				} else res();
			}; step();
		});
	}
	stopChargeOsc() { try { this.CHARGE_OSCILLATOR?.stop(); } catch (e) {} this.CHARGE_OSCILLATOR = null; }

	async onOpen() {
		this.modalEl.parentElement.addClass("stamp-modal-shell"); this.modalEl.setAttribute("tabindex", "-1"); this.scope.register([], "Escape", () => false);
		const theme = this.PAYLOAD_DATA.PAPER_THEME, rnd = createPrng((this.PAYLOAD_DATA.SEED_HASH >>> 0) ^ 0x9E3779B9), root = this.contentEl;
		root.empty();
		this.AUDIO_CONTEXT = new window.AudioContext();
		this.MASTER_GAIN_NODE = this.AUDIO_CONTEXT.createGain();
		this.MASTER_GAIN_NODE.gain.setValueAtTime(SETTINGS.SOUND_LOUDNESS, this.AUDIO_CONTEXT.currentTime);
		this.MASTER_GAIN_NODE.connect(this.AUDIO_CONTEXT.destination);
		if (this.AUDIO_CONTEXT.state === "suspended") this.AUDIO_CONTEXT.resume();

		const playPulse = (t) => { if (!this.PAYLOAD_DATA.IS_QUICK_MODE) playCharacterMicroPulse(this.AUDIO_CONTEXT, this.MASTER_GAIN_NODE, this.PAYLOAD_DATA.SEED_HASH, t); };
		const slot = document.createElement("div"); slot.className = "stamp-paper-slot"; slot.style.background = theme.BORDER_COLOR; slot.style.color = theme.BUTTON_TEXT;
		slot.innerHTML = `<span>THERMAL FEED // SEED #${(this.PAYLOAD_DATA.SEED_HASH >>> 0).toString(16).toUpperCase()}</span><span>PERSISTENT WINDOW</span>`; root.appendChild(slot);

		const sheet = document.createElement("div"); sheet.className = "stamp-paper-sheet is-window-focused";
		Object.entries({ "--stamp-paper-background": theme.PAPER_BACKGROUND, "--stamp-ink-color": theme.TEXT_INK_COLOR, "--stamp-border-color": theme.BORDER_COLOR, "--stamp-card-background": theme.CARD_BACKGROUND, "--stamp-accent-background": theme.ACCENT_BACKGROUND, "--stamp-accent-ink": theme.ACCENT_INK, "--stamp-button-text": theme.BUTTON_TEXT, "--stamp-ink-blend": theme.INK_BLEND_MODE }).forEach(([k, v]) => sheet.style.setProperty(k, v));
		root.appendChild(sheet);

		const bgCanvas = document.createElement("canvas"); bgCanvas.className = "stamp-paper-ascii-canvas"; sheet.appendChild(bgCanvas);
		const closeBtn = document.createElement("button"); closeBtn.className = "stamp-close-x-button"; closeBtn.textContent = "X"; sheet.appendChild(closeBtn);
		const fg = document.createElement("div"); fg.className = "stamp-paper-foreground"; sheet.appendChild(fg);

		let cachedW = 0, cachedH = 0, cachedArt = null;
		const paintBg = (force = false) => {
			// Super-sample live modal background at 2x (or devicePixelRatio) so it matches export crispness
			const RENDER_SCALE = Math.max(2, window.devicePixelRatio || 1);
			const w = Math.round(Math.max(480, sheet.clientWidth || 720) * RENDER_SCALE);
			const h = Math.round(Math.max(320, sheet.clientHeight || 480) * RENDER_SCALE);
			if (force || !cachedArt || Math.abs(w - cachedW) > 24 || Math.abs(h - cachedH) > 48) {
				cachedW = w; cachedH = h;
				cachedArt = renderBackgroundArtwork(w, h, this.PAYLOAD_DATA.SEED_HASH, theme, {
					imageLuminance: this.PAYLOAD_DATA.IMAGE_LUMINANCE || null,
					taskText: this.PAYLOAD_DATA.TASK_TEXT
				}).canvas;
			}
			bgCanvas.width = w; bgCanvas.height = h; bgCanvas.getContext("2d").drawImage(cachedArt, 0, 0);
		};
		const modalMix = getVisualMixProfile(this.PAYLOAD_DATA.SEED_HASH);
		const hitShake = () => {
			if (modalMix.USE_SHAKE === "CALM") {
				return sheet.animate([
					{ transform: "scale(1)" },
					{ transform: "scale(1.01)" },
					{ transform: "scale(1)" }
				], { duration: 160, easing: "ease-out" });
			}
			const amp = modalMix.USE_SHAKE === "MIXED" ? 7 : 22;
			const rot = modalMix.USE_SHAKE === "MIXED" ? 1.4 : 5;
			return sheet.animate([
				{ transform: "translate(0,0) rotate(0deg)" },
				{ transform: `translate(${Math.round((Math.random()-0.5)*amp)}px,${Math.round((Math.random()-0.5)*amp*0.8)}px) rotate(${((Math.random()-0.5)*rot).toFixed(2)}deg)` },
				{ transform: "translate(0,0) rotate(0deg)" }
			], { duration: 170, easing: "cubic-bezier(0.22,1,0.36,1)" });
		};

		this.WINDOW_POINTER_HANDLER = (ev) => { this.IS_WINDOW_FOCUSED = this.modalEl.contains(ev.target); sheet.classList.toggle("is-window-focused", this.IS_WINDOW_FOCUSED); };
		window.addEventListener("mousedown", this.WINDOW_POINTER_HANDLER, true);
		const lineDur = () => ((Math.max(40, SETTINGS.PRINTER_LINE_DELAY_MINIMUM_MILLISECONDS) + rnd() * 120) / Math.max(0.1, SETTINGS.ANIMATION_SPEED_MULTIPLIER));

		if (this.MODE === "TICKET_PRINT") {
			const box = document.createElement("div"); box.className = "stamp-content-box"; box.style.marginTop = "26px"; fg.appendChild(box);
			const entries = this.PAYLOAD_DATA.PREVIEW_ENTRIES || [];
			const divs = entries.map((e, i) => { const d = document.createElement("div"); d.className = i === 0 ? "stamp-subheader-text" : ""; if (e.DEPTH > 0) d.style.marginLeft = `${e.DEPTH * 18}px`; box.appendChild(d); return d; });
			const barRow = document.createElement("div"); barRow.style.fontWeight = "bold"; barRow.style.fontSize = "17px";
			const bTargets = (this.PAYLOAD_DATA.BARCODE_ITEMS || []).map((bi) => { const s = document.createElement("span"); s.style.color = bi.COLOR; barRow.appendChild(s); return { el: s, text: bi.TEXT }; });
			const seedSp = document.createElement("span"); barRow.appendChild(seedSp); bTargets.push({ el: seedSp, text: `  ${this.PAYLOAD_DATA.BARCODE_SEED_LABEL || ""}` });
			box.appendChild(barRow); paintBg(true);

			let done = false;
			const finishTkt = async () => { this.PAYLOAD_DATA.FINAL_PAPER_PNG_BYTES = await canvasToPngBytes(await renderPaperToCanvas(this.PAYLOAD_DATA, false, null, { exportWidth: 1400 })); this.IS_COMPLETED = true; this.close(); };
			closeBtn.onclick = finishTkt;
			this.KEY_DOWN_HANDLER = (ev) => { if (this.IS_WINDOW_FOCUSED && !ev.repeat && done && (ev.key === " " || ev.key === "Enter")) { ev.preventDefault(); finishTkt(); } };
			window.addEventListener("keydown", this.KEY_DOWN_HANDLER);

			for (let i = 0; i < entries.length; i++) {
				if (this.AUDIO_CONTEXT?.state === "closed") return;
				playPulse(entries[i].TEXT); const d = lineDur();
				await this.typewriteText(divs[i], entries[i].TEXT, d, () => paintBg(false));
				await new Promise((r) => this.scheduleTimeout(r, Math.max(25, Math.floor(d * 0.2))));
			}
			playPulse(this.PAYLOAD_DATA.BARCODE_SEED_LABEL || "");
			for (const bt of bTargets) await this.typewriteText(bt.el, bt.text, 22 / Math.max(0.1, SETTINGS.ANIMATION_SPEED_MULTIPLIER), () => paintBg(false));
			done = true;
			const hint = document.createElement("div"); hint.className = "stamp-subtask-banner"; hint.textContent = "[ TICKET PRINTED — PRESS [SPACE] OR CLICK [X] TO SAVE & CLOSE ]";
			hint.onclick = finishTkt; fg.appendChild(hint); paintBg(false); return;
		}

		// RECEIPT_STAMP MODE
		const hBox = document.createElement("div"); hBox.className = "stamp-content-box"; fg.appendChild(hBox);
		const hTitle = document.createElement("div"); hTitle.className = "stamp-subheader-text"; hTitle.style.paddingRight = "44px"; hBox.appendChild(hTitle);
		const cbChildren = (this.PAYLOAD_DATA.CHILDREN || []).filter((c) => c.IS_CHECKBOX);
		const fTexts = [`TICKET: ${this.PAYLOAD_DATA.TICKET_NAME || ""} (DATE: ${this.PAYLOAD_DATA.TICKET_DATE || ""})`, `MAIN TASK: [ ] ${this.PAYLOAD_DATA.TASK_TEXT}`, `SUBTASKS: ${cbChildren.length}   |   TIER: ${this.PAYLOAD_DATA.RARITY_TIER}`];
		const fDivs = fTexts.map(() => { const d = document.createElement("div"); hBox.appendChild(d); return d; });

		const pEls = [], imgEls = [];
		for (const st of this.PAYLOAD_DATA.WORD_STAMP_IMAGES || []) {
			const ov = document.createElement("div"); ov.className = "stamp-floating-overlay";
			const sc = st.SIZE_SCALE || 1;
			const STAMP_SIZE_CSS = `calc(clamp(190px,31vh,33vw)*${sc.toFixed(2)})`;
			const HALF_SIZE_CSS = `calc(clamp(190px,31vh,33vw)*${(sc * 0.5).toFixed(2)})`;
			ov.style.width = STAMP_SIZE_CSS;
			ov.style.height = STAMP_SIZE_CSS;
			// Clamp stamp center inside 30px border margin while allowing full-region scatter
			ov.style.left = `clamp(calc(30px + ${HALF_SIZE_CSS}), ${st.OFFSET_X_PERCENT}%, calc(100% - 30px - ${HALF_SIZE_CSS}))`;
			ov.style.top = `clamp(calc(30px + ${HALF_SIZE_CSS}), ${st.OFFSET_Y_PERCENT}%, calc(100% - 30px - ${HALF_SIZE_CSS}))`;
			ov.style.transform = "translate(-50%, -50%)";
			const pr = document.createElement("div"); pr.className = "stamp-round-pressure"; pr.style.background = st.COLOR; ov.appendChild(pr); pEls.push(pr);
			const im = document.createElement("img"); im.className = "stamp-round-image";
			if (st.PNG_BYTES) { const u = URL.createObjectURL(new Blob([st.PNG_BYTES], { type: "image/png" })); this.WORD_STAMP_URLS.push(u); im.src = u; }
			ov.appendChild(im); imgEls.push(im); sheet.appendChild(ov);
		}
		
		// Randomize initial printing banner phrase per card
		const PRINTING_PHRASES = [
			"PRINTING CONTRACT...",
			"WARMING THERMAL HEAD...",
			"CHANNELING INK NOISE...",
			"DECODING BUREAUCRATIC FATE...",
			"ROLLING DOPAMINE MATRIX...",
			"COMPILING REALITY RECEIPT...",
			"FEEDING THE SLOT MACHINE...",
			"SUMMONING ELEMENTAL ARCHIVE...",
			"CALIBRATING CHAOS PRINTER...",
			"INSCRIBING CONTRACT GLYPHS..."
		];
		const promptBox = document.createElement("div"); promptBox.className = "stamp-content-box stamp-subheader-text"; promptBox.style.textAlign = "center";
		promptBox.textContent = PRINTING_PHRASES[Math.floor(rnd() * PRINTING_PHRASES.length)];
		fg.appendChild(promptBox);
		const tBox = document.createElement("div"); tBox.className = "stamp-content-box"; fg.appendChild(tBox);
		const clTitle = document.createElement("div"); clTitle.className = "stamp-subheader-text"; clTitle.style.marginBottom = "10px"; tBox.appendChild(clTitle);
		const mainRow = document.createElement("div"); mainRow.className = "stamp-side-checklist-item"; tBox.appendChild(mainRow);

		const childRows = [], cbStates = [], cbEls = [];
		for (const c of this.PAYLOAD_DATA.CHILDREN || []) {
			const r = document.createElement("div"); r.style.marginLeft = `${(c.DEPTH || 1) * 18}px`;
			if (c.IS_CHECKBOX) { cbStates.push(!!c.IS_CHECKED); r.className = `stamp-side-checklist-item${c.IS_CHECKED ? " is-checked" : ""}`; cbEls.push(r); }
			else r.className = "stamp-nested-note-item";
			tBox.appendChild(r); childRows.push({ el: r, child: c });
		}
		const descDiv = this.PAYLOAD_DATA.DESCRIPTION_TEXT ? document.createElement("div") : null; if (descDiv) { descDiv.style.fontSize = "14px"; descDiv.style.marginTop = "10px"; tBox.appendChild(descDiv); }
		const commDiv = this.PAYLOAD_DATA.COMMENTARY_TEXT ? document.createElement("div") : null; if (commDiv) { commDiv.style.fontSize = "14px"; commDiv.style.marginTop = "8px"; tBox.appendChild(commDiv); }
		const rewardArea = document.createElement("div"); rewardArea.style.marginTop = "10px"; tBox.appendChild(rewardArea);

		const barBox = document.createElement("div"); barBox.className = "stamp-content-box stamp-barcode-row"; barBox.style.fontWeight = "bold"; barBox.style.fontSize = "16px";
		const barL = document.createElement("div");
		for (const bi of this.PAYLOAD_DATA.BARCODE_ITEMS || []) { const s = document.createElement("span"); s.style.color = bi.COLOR; s.textContent = bi.TEXT; barL.appendChild(s); }
		const ssp = document.createElement("span"); ssp.textContent = `  ${this.PAYLOAD_DATA.BARCODE_SEED_LABEL || ""}`; barL.appendChild(ssp); barBox.appendChild(barL);
		const badge = document.createElement("span"); badge.className = "stamp-rarity-badge"; badge.textContent = `${this.PAYLOAD_DATA.RARITY_TIER} • ${this.PAYLOAD_DATA.STAMP_SHAPE_STYLE} • #${this.PAYLOAD_DATA.SERIAL_NUMBER}`; barBox.appendChild(badge);
		fg.appendChild(barBox); paintBg(true);

		let smash = 0, primed = false, holding = false, holdMs = 0, stage = "PRINT", subCursor = cbStates.findIndex((s) => !s);
		const holdDur = Math.max(200, SETTINGS.HOLD_DURATION_MILLISECONDS / Math.max(0.1, SETTINGS.ANIMATION_SPEED_MULTIPLIER));
		const wantsVideo = SETTINGS.RECEIPT_MEDIA_FORMAT === "SINGLE_VIDEO";

		let IS_FINISHING_CONTRACT = false;
		const finishContract = async (ok) => {
			if (IS_FINISHING_CONTRACT) return;
			IS_FINISHING_CONTRACT = true;
			if (ok) {
				try {
					// Record video ONLY AFTER all subtasks are checked so dimensions and rewards match the final closed contract!
					promptBox.textContent = "RECORDING FULL CONTRACT ARCHIVE...";
					if (wantsVideo) this.PAYLOAD_DATA.FINAL_VIDEO_OBJ = await recordReceiptVideo(this.PAYLOAD_DATA, cbStates);
					if (!this.PAYLOAD_DATA.FINAL_VIDEO_OBJ) this.PAYLOAD_DATA.FINAL_PAPER_PNG_BYTES = await canvasToPngBytes(await renderPaperToCanvas(this.PAYLOAD_DATA, true, cbStates, { exportWidth: 1400 }));
					this.IS_COMPLETED = true;
				} catch (err) {
					console.error("[STAMPSTAMPSTAMP SAVE ERROR]", err);
					this.IS_COMPLETED = false;
				}
			} else this.IS_COMPLETED = false;
			this.close();
		};
		closeBtn.onclick = () => finishContract(stage === "DONE");

		const runSemaphore = () => {
			stage = "WAIT"; holding = false;
			const READY_PHRASES = [
				"LOCKING TARGET...",
				"PRIMING HYDRAULIC SEAL...",
				"HOLD YOUR HORSES...",
				"ALIGNING STAMP MATRIX...",
				"CHARGING THE HAMMER..."
			];
			const THREE_PHRASES = [
				"3... WAIT FOR GREEN TONE!",
				"3... STEADY ON THE TRIGGER...",
				"3... BREATHE IN THE STEAM...",
				"3... EYES ON THE PAPER...",
				"3... DON'T JUMP THE GUN..."
			];
			const TWO_PHRASES = [
				"2... SET...",
				"2... INK PRESSURE RISING...",
				"2... FINGER ON [SPACE]...",
				"2... DIALING IN THE SEAL...",
				"2... ALMOST THERE..."
			];
			const ONE_PHRASES = [
				"1... BRACE YOURSELF...",
				"1... HOLD YOUR BREATH...",
				"1... FINAL COUNT...",
				"1... LOCKED AND LOADED...",
				"1... ABOUT TO SLAM..."
			];
			const GO_PHRASES = [
				"GO!! HOLD [SPACE] / [ENTER] OR MOUSE TO SEAL!",
				"GO!! SLAM AND HOLD TO STAMP IT!",
				"GO!! CRUSH THAT [SPACE] BAR NOW!",
				"GO!! POUR THE INK—HOLD IT DOWN!",
				"GO!! SEAL THE CONTRACT NOW!"
			];

			const SPEED_FACTOR = Math.max(0.1, SETTINGS.ANIMATION_SPEED_MULTIPLIER);
			// Brief settle delay after final smash so shake/render lag never swallows "3..."
			const SETTLE_MS = Math.max(120, Math.floor(240 / SPEED_FACTOR));
			const STEP_MS = Math.max(280, Math.floor(620 / SPEED_FACTOR));

			const beep = (f) => {
				if (this.PAYLOAD_DATA.IS_QUICK_MODE || this.AUDIO_CONTEXT?.state === "closed") return;
				const o = this.AUDIO_CONTEXT.createOscillator(), g = this.AUDIO_CONTEXT.createGain();
				o.type = "triangle"; o.frequency.setValueAtTime(f, this.AUDIO_CONTEXT.currentTime);
				g.gain.setValueAtTime(0.24, this.AUDIO_CONTEXT.currentTime); g.gain.exponentialRampToValueAtTime(0.001, this.AUDIO_CONTEXT.currentTime + 0.16);
				o.connect(g); g.connect(this.MASTER_GAIN_NODE); o.start(); o.stop(this.AUDIO_CONTEXT.currentTime + 0.17);
			};

			promptBox.textContent = READY_PHRASES[Math.floor(rnd() * READY_PHRASES.length)];
			this.scheduleTimeout(() => {
				promptBox.textContent = THREE_PHRASES[Math.floor(rnd() * THREE_PHRASES.length)];
				beep(330);
				this.scheduleTimeout(() => {
					promptBox.textContent = TWO_PHRASES[Math.floor(rnd() * TWO_PHRASES.length)];
					beep(440);
					this.scheduleTimeout(() => {
						promptBox.textContent = ONE_PHRASES[Math.floor(rnd() * ONE_PHRASES.length)];
						beep(587);
						this.scheduleTimeout(() => {
							beep(1046);
							primed = true;
							stage = "HOLD";
							promptBox.textContent = GO_PHRASES[Math.floor(rnd() * GO_PHRASES.length)];
						}, STEP_MS);
					}, STEP_MS);
				}, STEP_MS);
			}, SETTLE_MS);
		};

		const stampSub = async (idx) => {
			if (stage !== "SUB" || idx < 0 || cbStates[idx]) return;
			cbStates[idx] = true; const c = cbChildren[idx], row = cbEls[idx], rw = this.PAYLOAD_DATA.SUBTASK_REWARDS[idx] || "";
			row.classList.add("is-checked"); hitShake(); playPulse(`${c.SUBTASK_TEXT} ${rw}`);
			// Keep the task line clean and print the earned reward in the bottom rewards area
			await this.typewriteText(row, `[x] ${c.SUBTASK_TEXT}`, this.PAYLOAD_DATA.IS_QUICK_MODE ? 60 : 180, () => paintBg(false));
			const ban = rewardArea.querySelector(".stamp-subtask-banner");
			if (rw) {
				const SUB_REWARD_ROW = document.createElement("div");
				SUB_REWARD_ROW.className = "stamp-side-checklist-item";
				if (ban) rewardArea.insertBefore(SUB_REWARD_ROW, ban);
				else rewardArea.appendChild(SUB_REWARD_ROW);
				await this.typewriteText(SUB_REWARD_ROW, `REWARD (${c.SUBTASK_TEXT}): ${rw}`, this.PAYLOAD_DATA.IS_QUICK_MODE ? 60 : 200, () => paintBg(false));
			}
			const nxt = cbStates.findIndex((s) => !s);
			if (nxt >= 0) { subCursor = nxt; promptBox.textContent = `SUBTASK-STAMP (${cbStates.filter(Boolean).length + 1} / ${cbStates.length}): PRESS [SPACE] OR CLICK`; if (ban) { ban.textContent = `SUBTASK-STAMP: ${cbChildren[nxt].SUBTASK_TEXT}`; rewardArea.appendChild(ban); } }
			else {
				stage = "DONE";
				if (this.PAYLOAD_DATA.IS_QUICK_MODE) { promptBox.textContent = "ALL SUBTASKS STAMPED — SAVING..."; this.scheduleTimeout(() => finishContract(true), 250); }
				else { promptBox.textContent = "ALL SUBTASKS STAMPED — READY TO ARCHIVE!"; if (ban) { ban.textContent = "[ ALL SUB-STAMPS COMPLETE — CLICK OR [SPACE] TO SAVE ]"; ban.onclick = () => finishContract(true); rewardArea.appendChild(ban); } }
			}
			paintBg(false);
		};

		const triggerImpact = async () => {
			stage = "IMPACT"; pEls.forEach((p) => { p.style.opacity = "0"; });
			promptBox.textContent = "CONTRACT SEALED!!"; mainRow.classList.add("is-checked");
			appendWikilinkText(this.app, mainRow, `[x] ${this.PAYLOAD_DATA.TASK_TEXT}`, this.PAYLOAD_DATA.SOURCE_FILE?.path);
			const slamCls = modalMix.MODE === "HYPER_VIVID" ? "is-slammed" : (modalMix.MODE === "MIXED" ? "is-slammed-mixed" : "is-slammed-calm");
			imgEls.forEach((im) => im.classList.add(slamCls)); hitShake();

			if (!this.PAYLOAD_DATA.IS_QUICK_MODE && this.PAYLOAD_DATA.SOUND_WAV_BYTES && this.AUDIO_CONTEXT?.state !== "closed") {
				try { const buf = await this.AUDIO_CONTEXT.decodeAudioData(this.PAYLOAD_DATA.SOUND_WAV_BYTES.buffer.slice(0)), s = this.AUDIO_CONTEXT.createBufferSource(); s.buffer = buf; s.connect(this.MASTER_GAIN_NODE); s.start(); } catch (e) {}
			}

			const mr = document.createElement("div"); mr.className = "stamp-side-checklist-item"; rewardArea.appendChild(mr);
			await this.typewriteText(mr, `REWARD (${this.PAYLOAD_DATA.TASK_TEXT}): ${this.PAYLOAD_DATA.MAIN_REWARD_TEXT}`, this.PAYLOAD_DATA.IS_QUICK_MODE ? 70 : 280, () => paintBg(false));

			// Also print rewards for any subtasks that were already checked before sealing
			for (let preIdx = 0; preIdx < cbChildren.length; preIdx++) {
				if (cbStates[preIdx] && this.PAYLOAD_DATA.SUBTASK_REWARDS[preIdx]) {
					const PRE_ROW = document.createElement("div");
					PRE_ROW.className = "stamp-side-checklist-item";
					rewardArea.appendChild(PRE_ROW);
					await this.typewriteText(PRE_ROW, `REWARD (${cbChildren[preIdx].SUBTASK_TEXT}): ${this.PAYLOAD_DATA.SUBTASK_REWARDS[preIdx]}`, this.PAYLOAD_DATA.IS_QUICK_MODE ? 40 : 140, () => paintBg(false));
				}
			}

			const first = cbStates.findIndex((s) => !s);
			if (first >= 0) {
				subCursor = first; stage = "SUB";
				if (this.PAYLOAD_DATA.IS_QUICK_MODE) { for (let i = 0; i < cbStates.length; i++) if (!cbStates[i]) { await new Promise((r) => this.scheduleTimeout(r, 120)); await stampSub(i); } }
				else {
					promptBox.textContent = `SUBTASK-STAMP (${cbStates.filter(Boolean).length + 1} / ${cbStates.length}): PRESS [SPACE] OR CLICK`;
					const ban = document.createElement("div"); ban.className = "stamp-subtask-banner"; ban.textContent = `SUBTASK-STAMP: ${cbChildren[first].SUBTASK_TEXT}`; ban.onclick = () => stampSub(subCursor); rewardArea.appendChild(ban);
				}
			} else {
				stage = "DONE";
				if (this.PAYLOAD_DATA.IS_QUICK_MODE) this.scheduleTimeout(() => finishContract(true), 280);
				else { const fb = document.createElement("div"); fb.className = "stamp-subtask-banner"; fb.textContent = "[ RECEIPT SEALED — PRESS [SPACE] OR CLICK TO SAVE ]"; fb.onclick = () => finishContract(true); rewardArea.appendChild(fb); }
			}
			paintBg(false);
		};

		cbEls.forEach((el, idx) => { el.onclick = () => stampSub(idx); });
		const strike = () => {
			smash++; hitShake();
			if (this.AUDIO_CONTEXT?.state !== "closed") {
				const o = this.AUDIO_CONTEXT.createOscillator(), g = this.AUDIO_CONTEXT.createGain();
				o.type = "square"; o.frequency.setValueAtTime(220 + smash * 75, this.AUDIO_CONTEXT.currentTime);
				g.gain.setValueAtTime(0.24, this.AUDIO_CONTEXT.currentTime); g.gain.exponentialRampToValueAtTime(0.001, this.AUDIO_CONTEXT.currentTime + 0.06);
				o.connect(g); g.connect(this.MASTER_GAIN_NODE); o.start(); o.stop(this.AUDIO_CONTEXT.currentTime + 0.07);
			}
			if (smash < SETTINGS.SMASH_TARGET_COUNT) promptBox.textContent = `STRIKE [SPACE] OR CLICK PAPER (${smash} / ${SETTINGS.SMASH_TARGET_COUNT})`;
			else runSemaphore();
		};
		sheet.onmousedown = (ev) => { if (ev.target !== closeBtn) { if (stage === "SMASH") strike(); else if (stage === "HOLD" && primed) holding = true; } };
		this.MOUSE_UP_HANDLER = () => { holding = false; this.stopChargeOsc(); }; window.addEventListener("mouseup", this.MOUSE_UP_HANDLER);

		this.ACTIVE_INTERVALS.push(setInterval(() => {
			if (stage !== "HOLD" || this.PAYLOAD_DATA.IS_QUICK_MODE) return;
			if (holding) {
				holdMs = Math.min(holdDur, holdMs + 30); const r = holdMs / holdDur;
				pEls.forEach((p) => { p.style.opacity = String(0.28 + r * 0.68); p.style.transform = `scale(${0.04 + r * 0.96})`; });
				if (modalMix.USE_SHAKE !== "CALM") {
					const jAmp = modalMix.USE_SHAKE === "HYPER" ? 10 : 3;
					sheet.style.transform = `translate(${(rnd() - 0.5) * r * jAmp}px,${(rnd() - 0.5) * r * jAmp}px)`;
				}
				if (this.CHARGE_OSCILLATOR && this.AUDIO_CONTEXT?.state !== "closed") this.CHARGE_OSCILLATOR.frequency.setValueAtTime(95 + r * 340, this.AUDIO_CONTEXT.currentTime);
				if (holdMs >= holdDur) { this.stopChargeOsc(); sheet.style.transform = ""; triggerImpact(); }
			} else if (holdMs > 0) {
				holdMs = Math.max(0, holdMs - 50); const r = holdMs / holdDur;
				pEls.forEach((p) => { p.style.opacity = String(r * 0.6); p.style.transform = `scale(${0.04 + r * 0.96})`; }); sheet.style.transform = "";
			}
		}, 30));

		this.KEY_DOWN_HANDLER = (ev) => {
			if (!this.IS_WINDOW_FOCUSED || (ev.key !== " " && ev.key !== "Enter")) return; ev.preventDefault();
			if (stage === "SMASH" && !ev.repeat) strike();
			else if (stage === "HOLD" && primed && !this.PAYLOAD_DATA.IS_QUICK_MODE) {
				holding = true;
				if (this.AUDIO_CONTEXT?.state !== "closed" && !this.CHARGE_OSCILLATOR) {
					this.CHARGE_OSCILLATOR = this.AUDIO_CONTEXT.createOscillator(); const g = this.AUDIO_CONTEXT.createGain();
					this.CHARGE_OSCILLATOR.type = modalMix.AUDIO_STYLE === "HYPER" ? "sawtooth" : (modalMix.AUDIO_STYLE === "MIXED" ? "triangle" : "sine");
					this.CHARGE_OSCILLATOR.frequency.setValueAtTime(95, this.AUDIO_CONTEXT.currentTime);
					g.gain.setValueAtTime(modalMix.AUDIO_STYLE === "HYPER" ? 0.08 : (modalMix.AUDIO_STYLE === "MIXED" ? 0.05 : 0.04), this.AUDIO_CONTEXT.currentTime);
					this.CHARGE_OSCILLATOR.connect(g); g.connect(this.MASTER_GAIN_NODE); this.CHARGE_OSCILLATOR.start();
				}
			} else if (stage === "SUB" && !ev.repeat) stampSub(subCursor);
			else if (stage === "DONE" && !ev.repeat) finishContract(true);
		};
		this.KEY_UP_HANDLER = (ev) => { if (ev.key === " " || ev.key === "Enter") { holding = false; this.stopChargeOsc(); } };
		window.addEventListener("keydown", this.KEY_DOWN_HANDLER); window.addEventListener("keyup", this.KEY_UP_HANDLER);

		const intro = [
			{ el: hTitle, text: `CONTRACT CLOSURE // ${this.PAYLOAD_DATA.CHECKLIST_HEADING.toUpperCase()}`, sound: true },
			...fDivs.map((el, i) => ({ el, text: fTexts[i], sound: true })),
			{ el: clTitle, text: "TASKS & SUBTASKS", sound: false },
			{ el: mainRow, text: `[ ] ${this.PAYLOAD_DATA.TASK_TEXT}`, sound: true },
			...childRows.map(({ el, child }) => ({ el, text: child.IS_CHECKBOX ? `${child.IS_CHECKED ? "[x]" : "[ ]"} ${child.SUBTASK_TEXT}` : child.SUBTASK_TEXT, sound: true }))
		];
		if (descDiv) intro.push({ el: descDiv, text: `INFO: ${this.PAYLOAD_DATA.DESCRIPTION_TEXT}`, sound: true });
		if (commDiv) intro.push({ el: commDiv, text: `NOTE: ${this.PAYLOAD_DATA.COMMENTARY_TEXT}`, sound: true });

		for (const it of intro) {
			if (this.AUDIO_CONTEXT?.state === "closed") return;
			if (it.sound) playPulse(it.text);
			const d = this.PAYLOAD_DATA.IS_QUICK_MODE ? Math.max(18, Math.floor(40 / Math.max(0.1, SETTINGS.ANIMATION_SPEED_MULTIPLIER))) : lineDur();
			await this.typewriteText(it.el, it.text, d, () => paintBg(false));
			await new Promise((r) => this.scheduleTimeout(r, this.PAYLOAD_DATA.IS_QUICK_MODE ? 10 : Math.max(20, Math.floor(d * 0.2))));
		}
		if (this.PAYLOAD_DATA.IS_QUICK_MODE) { stage = "HOLD"; promptBox.textContent = "QUICK SEALING CONTRACT..."; this.scheduleTimeout(triggerImpact, 120); }
		else { stage = "SMASH"; promptBox.textContent = `STRIKE [SPACE] / [ENTER] OR CLICK PAPER (0 / ${SETTINGS.SMASH_TARGET_COUNT})`; paintBg(false); }
	}

	onClose() {
		this.ACTIVE_TIMERS.forEach(clearTimeout); this.ACTIVE_INTERVALS.forEach(clearInterval);
		if (this.WINDOW_POINTER_HANDLER) window.removeEventListener("mousedown", this.WINDOW_POINTER_HANDLER, true);
		if (this.MOUSE_UP_HANDLER) window.removeEventListener("mouseup", this.MOUSE_UP_HANDLER);
		if (this.KEY_DOWN_HANDLER) window.removeEventListener("keydown", this.KEY_DOWN_HANDLER);
		if (this.KEY_UP_HANDLER) window.removeEventListener("keyup", this.KEY_UP_HANDLER);
		this.stopChargeOsc(); this.WORD_STAMP_URLS.forEach((u) => URL.revokeObjectURL(u));
		if (this.AUDIO_CONTEXT?.state !== "closed") this.AUDIO_CONTEXT.close();
		this.contentEl.empty(); this.ON_COMPLETE_CALLBACK?.(this.IS_COMPLETED);
	}
}

class TICKET_PICKER_MODAL extends FuzzySuggestModal {
	constructor(app, plugin, onSelect) { super(app); this.ON_SELECT = onSelect; this.PICKED = false; this.setPlaceholder(`Select unfinished Ticket from ${SETTINGS.TICKETS_DIRECTORY}...`); }
	getItems() {
		const root = normalizePath(SETTINGS.TICKETS_DIRECTORY) + "/";
		return this.app.vault.getMarkdownFiles().filter((f) => {
			if (!f.path.startsWith(root)) return false;
			const fm = this.app.metadataCache.getFileCache(f)?.frontmatter;
			return fm?.STAMP_SEED !== undefined && !(Array.isArray(fm[SETTINGS.STAMPED_COMPLETION_PROPERTY_NAME]) && fm[SETTINGS.STAMPED_COMPLETION_PROPERTY_NAME].includes(SETTINGS.STAMPED_PROPERTY_VALUE));
		});
	}
	getItemText(f) { return f.basename; }
	onChooseItem(f) { this.PICKED = true; this.ON_SELECT(f); }
	onClose() { super.onClose(); setTimeout(() => { if (!this.PICKED) this.ON_SELECT(null); }, 50); }
}

class STAMP_SETTING_TAB extends PluginSettingTab {
	constructor(app, plugin) { super(app, plugin); this.PARENT_PLUGIN = plugin; }
	addText(p, name, key, desc = "", tx = null) {
		const s = new Setting(p).setName(name); if (desc) s.setDesc(desc);
		s.addText((tc) => tc.setValue(String(SETTINGS[key] ?? "")).onChange(async (v) => { const r = tx ? tx(v) : v; if (r !== undefined) { SETTINGS[key] = r; await this.PARENT_PLUGIN.SAVE_SETTINGS(); } }));
	}
	addToggle(p, name, key, desc = "") {
		const s = new Setting(p).setName(name); if (desc) s.setDesc(desc);
		s.addToggle((tg) => tg.setValue(!!SETTINGS[key]).onChange(async (v) => { SETTINGS[key] = v; await this.PARENT_PLUGIN.SAVE_SETTINGS(); }));
	}
	display() {
		const el = this.containerEl; el.empty(); el.createEl("h2", { text: "STAMPSTAMPSTAMP Settings" });
		const sec = (title, open = false) => { const d = el.createEl("details", open ? { attr: { open: "" } } : {}); d.style.marginBottom = "12px"; d.createEl("summary", { text: title }).style.fontWeight = "bold"; return d; };

		const vSec = sec("Vault Settings (Folders, Templates & Properties)", true);
		this.addText(vSec, "Tickets Directory (Vault)", "TICKETS_DIRECTORY");
		new Setting(vSec).setName("Ticket Selection Mode").addDropdown((dd) => dd.addOption("RANDOM", "Random Unchecked Task").addOption("TOP_TO_BOTTOM", "Top-to-Bottom").setValue(SETTINGS.TICKET_SELECTION_MODE).onChange(async (v) => { SETTINGS.TICKET_SELECTION_MODE = v; await this.PARENT_PLUGIN.SAVE_SETTINGS(); }));
		this.addText(vSec, "Receipts Directory (Vault)", "RECEIPTS_DIRECTORY");
		this.addText(vSec, "Images Directory (Vault)", "IMAGES_DIRECTORY");
		this.addToggle(vSec, "Enable Random Vault Note Sentences", "USE_VAULT_QUOTES");
		this.addText(vSec, "Vault Quotes Directory", "VAULT_QUOTES_DIRECTORY");
		this.addText(vSec, "Ticket Template Path", "TICKET_TEMPLATE_PATH");
		this.addText(vSec, "Receipt Template Path", "RECEIPT_TEMPLATE_PATH");
		this.addText(vSec, "Checklist Outbound Tickets Property", "OUTBOUND_TICKETS_PROPERTY_NAME");
		this.addText(vSec, "Checklist Outbound Receipts Property", "OUTBOUND_RECEIPTS_PROPERTY_NAME");
		this.addToggle(vSec, "Receipt Body Backlink to Ticket", "ENABLE_RECEIPT_TO_TICKET_BODY_BACKLINK");
		this.addToggle(vSec, "Ticket Body Backlink to Receipt", "ENABLE_TICKET_TO_RECEIPT_BODY_BACKLINK");
		this.addText(vSec, "Receipt Frontmatter Backlink (to Ticket)", "RECEIPT_TO_TICKET_FRONTMATTER_PROPERTY");
		this.addText(vSec, "Ticket Frontmatter Link (to Receipt)", "TICKET_TO_RECEIPT_FRONTMATTER_PROPERTY");
		this.addText(vSec, "Stamped Completion Property", "STAMPED_COMPLETION_PROPERTY_NAME");
		this.addText(vSec, "Stamped Value", "STAMPED_PROPERTY_VALUE");
		this.addText(vSec, "Datetime Format", "DATETIME_FORMAT");

		const visSec = sec("Visual & Audio Settings (Intensity, Video, Loudness & Speed)", true);
		new Setting(visSec)
			.setName("Visual & Sensory Intensity")
			.setDesc("Calm = pastels, Balatro swirls & 2nd-grade stamps. Mixed = 50/50 blend (1–2 Hyper elements + Calm elements). Hyper Vivid = full chaos.")
			.addDropdown((dd) => dd
				.addOption("MIXED", "Mixed 50/50")
				.addOption("CALM", "Calm (Low Stimulation / 2nd-Grade Stamps)")
				.addOption("HYPER_VIVID", "Hyper Vivid (Full High Stimulation)")
				.setValue(SETTINGS.VISUAL_INTENSITY || "MIXED")
				.onChange(async (v) => { SETTINGS.VISUAL_INTENSITY = v; await this.PARENT_PLUGIN.SAVE_SETTINGS(); })
			);
		new Setting(visSec).setName("Receipt Media Export").setDesc("Single MP4/WebM video (full closed contract size, zero cutoffs) or separate PNG + WAV.").addDropdown((dd) => dd.addOption("SINGLE_VIDEO", "Single Video File (.mp4 / .webm + Embedded Audio)").addOption("PNG_AND_WAV", "Separate Full-Res PNG + WAV").setValue(SETTINGS.RECEIPT_MEDIA_FORMAT).onChange(async (v) => { SETTINGS.RECEIPT_MEDIA_FORMAT = v; await this.PARENT_PLUGIN.SAVE_SETTINGS(); }));
		new Setting(visSec).setName("Sound Loudness").addSlider((sl) => sl.setLimits(0, 1, 0.05).setValue(SETTINGS.SOUND_LOUDNESS).setDynamicTooltip().onChange(async (v) => { SETTINGS.SOUND_LOUDNESS = v; await this.PARENT_PLUGIN.SAVE_SETTINGS(); }));
		new Setting(visSec).setName("Animation Speed Multiplier").addSlider((sl) => sl.setLimits(0.2, 3.0, 0.05).setValue(SETTINGS.ANIMATION_SPEED_MULTIPLIER).setDynamicTooltip().onChange(async (v) => { SETTINGS.ANIMATION_SPEED_MULTIPLIER = v; await this.PARENT_PLUGIN.SAVE_SETTINGS(); }));
		const pInt = (m) => (v) => { const n = parseInt(v, 10); return Number.isFinite(n) && n >= m ? n : undefined; };
		this.addText(visSec, "Printer Min Delay (ms)", "PRINTER_LINE_DELAY_MINIMUM_MILLISECONDS", "", pInt(50));
		this.addText(visSec, "Printer Max Delay (ms)", "PRINTER_LINE_DELAY_MAXIMUM_MILLISECONDS", "", pInt(50));
		this.addText(visSec, "Smash Strikes Before Hold", "SMASH_TARGET_COUNT", "", pInt(1));
		this.addText(visSec, "Hold Duration (ms)", "HOLD_DURATION_MILLISECONDS", "", pInt(200));

		const apiSec = sec("API & External Settings (NASA, Books, Spotify & Debug)");
		this.addToggle(apiSec, "Enable NASA Space Images", "NASA_ENABLED");
		this.addText(apiSec, "NASA Directory", "NASA_DIRECTORY");
		this.addText(apiSec, "NASA API Key", "NASA_API_KEY");
		this.addToggle(apiSec, "Enable PDF Book Quotes", "USE_BOOKS_QUOTES");
		this.addText(apiSec, "PDF Books Directory", "BOOKS_DIRECTORY");
		this.addToggle(apiSec, "Enable Random Fact API", "USE_RANDOM_FACT_API");
		this.addToggle(apiSec, "Spotify Startup Notice", "SPOTIFY_NOTICE_ENABLED");
		this.addText(apiSec, "Spotify Playlist URI", "SPOTIFY_PLAYLIST_URI");
		this.addText(apiSec, "Spicetify Bridge Port", "SPICETIFY_BRIDGE_PORT", "", (v) => { const p = parseInt(v, 10); return Number.isFinite(p) && p >= 1024 && p <= 65535 ? p : undefined; });
		this.addToggle(apiSec, "Debug Mode", "DEBUG_MODE");
	}
}

module.exports = STAMP_STAMP_STAMP_PLUGIN;
