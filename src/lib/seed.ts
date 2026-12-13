import type { SqlExecutor } from "./db";
import type { TopicCategory } from "./types";

type SeedNode = [title: string, description: string, wiki: string, parent: number];
interface Seed {
  id: string;
  title: string;
  description: string;
  category: TopicCategory;
  nodes: SeedNode[];
}
const seeds: Seed[] = [
  {
    id: "consciousness",
    title: "What makes us conscious?",
    description:
      "A journey from neurons to the experience of being you. Follow the questions science and philosophy are still trying to answer.",
    category: "Science",
    nodes: [
      [
        "Consciousness",
        "How does a physical brain give rise to subjective experience? Begin with the competing definitions and open questions.",
        "Consciousness",
        -1,
      ],
      [
        "The hard problem",
        "Why should processing information feel like anything at all? Explore David Chalmers’s distinction between function and experience.",
        "Hard_problem_of_consciousness",
        0,
      ],
      [
        "Neural correlates",
        "Researchers study the neural activity associated with particular conscious experiences. Correlation is a starting point, not a complete explanation.",
        "Neural_correlates_of_consciousness",
        0,
      ],
      [
        "Lucid dreaming",
        "Sometimes a dreamer becomes aware that they are dreaming. What can that reveal about awareness and sleep?",
        "Lucid_dream",
        0,
      ],
      [
        "Qualia",
        "The redness of red, the taste of coffee: philosophy asks how private experiences relate to physical descriptions.",
        "Qualia",
        1,
      ],
      [
        "Global workspace",
        "One family of theories proposes that conscious information becomes broadly available to different cognitive systems.",
        "Global_workspace_theory",
        2,
      ],
      [
        "Animal awareness",
        "How can we investigate experience in creatures that cannot describe it in human language?",
        "Animal_consciousness",
        2,
      ],
    ],
  },
  {
    id: "fungal-networks",
    title: "The hidden world beneath our feet",
    description:
      "Meet the fungi, partnerships, and underground networks that make a forest much more than its trees.",
    category: "Nature",
    nodes: [
      [
        "Fungal networks",
        "Fungal threads can form extensive networks in soil and wood. Their ecological roles reach far beyond the mushrooms we see.",
        "Mycelium",
        -1,
      ],
      [
        "Mycorrhiza",
        "Many plants associate with fungi around their roots, exchanging resources in relationships that vary by species and conditions.",
        "Mycorrhiza",
        0,
      ],
      [
        "The wood-wide web debate",
        "Shared fungal networks can connect plants. Claims about intentional cooperation and forest-wide communication remain debated.",
        "Mycorrhizal_network",
        0,
      ],
      [
        "Nature’s recyclers",
        "Fungi help break down organic matter, returning elements to cycles that sustain ecosystems.",
        "Decomposer",
        0,
      ],
      [
        "Lichen partnerships",
        "Lichens bring fungi together with photosynthetic partners in remarkably resilient associations.",
        "Lichen",
        1,
      ],
      [
        "Bioluminescent fungi",
        "Some fungi glow through chemical reactions. Discover how living light appears in the fungal kingdom.",
        "Bioluminescent_fungi",
        2,
      ],
      [
        "Mycelium materials",
        "Researchers and designers grow fungal composites for packaging, insulation, and other material applications.",
        "Mycelium-based_materials",
        3,
      ],
    ],
  },
  {
    id: "ancient-cities",
    title: "Cities before our time",
    description:
      "How did humans learn to live together at extraordinary scale? Trace the experiments that became civilization.",
    category: "History",
    nodes: [
      [
        "The first cities",
        "Urban life emerged in different regions through different histories. Start with the evidence and the difficulty of defining a city.",
        "History_of_the_city",
        -1,
      ],
      [
        "Uruk",
        "A major center in ancient Mesopotamia, Uruk offers clues about urban growth, institutions, and early writing.",
        "Uruk",
        0,
      ],
      [
        "Mohenjo-daro",
        "Explore the streets, drainage, and unanswered questions of a major Indus Valley settlement.",
        "Mohenjo-daro",
        0,
      ],
      [
        "Teotihuacan",
        "A vast Mesoamerican city with monumental avenues, apartment compounds, and a history still being reconstructed.",
        "Teotihuacan",
        0,
      ],
      [
        "The invention of writing",
        "Early writing systems recorded transactions and ideas, transforming what could be remembered and administered.",
        "History_of_writing",
        1,
      ],
      [
        "Ancient water systems",
        "Supplying and moving water shaped settlement, engineering, and public life across civilizations.",
        "History_of_water_supply_and_sanitation",
        2,
      ],
      [
        "Urban archaeology",
        "Buildings, rubbish, and buried streets help archaeologists reconstruct the everyday lives of city dwellers.",
        "Urban_archaeology",
        3,
      ],
    ],
  },
  {
    id: "internet-history",
    title: "How the internet became everything",
    description:
      "A network of networks, a few radical ideas, and the protocols quietly connecting our lives.",
    category: "Technology",
    nodes: [
      [
        "A network of networks",
        "The internet links independently operated networks using shared protocols. Its history includes many institutions and inventions.",
        "History_of_the_Internet",
        -1,
      ],
      [
        "ARPANET",
        "An early packet-switching network helped researchers develop ideas that contributed to today’s internet.",
        "ARPANET",
        0,
      ],
      [
        "TCP/IP",
        "A suite of protocols lets diverse networks exchange data without requiring identical underlying hardware.",
        "Internet_protocol_suite",
        0,
      ],
      [
        "The World Wide Web",
        "Hypertext, URLs, HTTP, and browsers made a connected information space available over the internet.",
        "World_Wide_Web",
        0,
      ],
      [
        "Packet switching",
        "Messages can be divided into packets and forwarded through a network, sharing links with other traffic.",
        "Packet_switching",
        1,
      ],
      [
        "The domain name system",
        "The DNS translates familiar names into the records needed to locate services on the internet.",
        "Domain_Name_System",
        2,
      ],
      [
        "Open-source culture",
        "Shared source code and collaborative development have played a substantial role in internet infrastructure.",
        "Open-source_software",
        3,
      ],
    ],
  },
  {
    id: "deep-ocean",
    title: "An ocean we barely know",
    description:
      "Descend beyond sunlight into strange ecosystems, astonishing adaptations, and Earth’s deepest frontiers.",
    category: "Nature",
    nodes: [
      [
        "The deep ocean",
        "Below the sunlit surface lie vast habitats shaped by darkness, pressure, and scarce resources.",
        "Deep_sea",
        -1,
      ],
      [
        "Hydrothermal vents",
        "Hot fluids meet cold seawater at vent systems that can support ecosystems powered by chemical energy.",
        "Hydrothermal_vent",
        0,
      ],
      [
        "Living light",
        "Many marine organisms produce light for functions including defense, communication, and hunting.",
        "Bioluminescence",
        0,
      ],
      [
        "The hadal zone",
        "Ocean trenches extend into a deep-sea zone with immense pressures and specialized life.",
        "Hadal_zone",
        0,
      ],
      [
        "Chemosynthesis",
        "Some organisms use energy from chemical reactions to build organic compounds without sunlight.",
        "Chemosynthesis",
        1,
      ],
      [
        "The giant squid",
        "An elusive deep-water animal has inspired stories while presenting unusual challenges for researchers.",
        "Giant_squid",
        2,
      ],
      [
        "Marine snow",
        "Falling particles carry organic material from upper waters into deeper ecosystems and the seafloor.",
        "Marine_snow",
        3,
      ],
    ],
  },
  {
    id: "time-perception",
    title: "Why time feels so strange",
    description:
      "A minute can drag. A year can vanish. Explore the clocks in our bodies, brains, and memories.",
    category: "Ideas",
    nodes: [
      [
        "Our sense of time",
        "Subjective time depends on attention, memory, emotion, and the task we use to measure it.",
        "Time_perception",
        -1,
      ],
      [
        "Attention and duration",
        "What we attend to can change our estimates of how long an interval lasts.",
        "Time_perception#Types_of_temporal_illusions",
        0,
      ],
      [
        "Circadian rhythms",
        "Biological cycles help coordinate sleep, hormones, and other processes with the day-night cycle.",
        "Circadian_rhythm",
        0,
      ],
      [
        "Memory and novelty",
        "Remembering an interval and experiencing it in the moment are different tasks, and can produce different judgments.",
        "Time_perception#Age-related_changes",
        0,
      ],
      [
        "Flow states",
        "Deep involvement in a challenging activity can come with a changed sense of time and self-awareness.",
        "Flow_(psychology)",
        1,
      ],
      [
        "Chronotypes",
        "People differ in their preferred timing of sleep and activity, influenced by biology and environment.",
        "Chronotype",
        2,
      ],
      [
        "The philosophy of time",
        "Is the present special? Philosophers debate passage, persistence, and the nature of past and future.",
        "Philosophy_of_space_and_time",
        3,
      ],
    ],
  },
];
const positions = [
  [0, 0],
  [-300, -170],
  [310, -170],
  [0, 230],
  [-570, -40],
  [590, -40],
  [290, 350],
];

export async function seedDatabase(sql: SqlExecutor): Promise<void> {
  for (const seed of seeds) {
    const inserted = await sql.query<{ id: string }>(
      `INSERT INTO maps (id, owner_hash, title, description, category, is_public, author)
      VALUES ($1, 'system:seed', $2, $3, $4, true, 'Rabbit Hole collection') ON CONFLICT DO NOTHING RETURNING id`,
      [seed.id, seed.title, seed.description, seed.category],
    );
    if (!inserted.rows.length) continue;
    for (let i = 0; i < seed.nodes.length; i++) {
      const [title, description, wiki, parent] = seed.nodes[i];
      await sql.query(
        "INSERT INTO nodes (id, map_id, parent_id, title, description, source_url, x, y) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)",
        [
          `${seed.id}-${i}`,
          seed.id,
          parent < 0 ? null : `${seed.id}-${parent}`,
          title,
          description,
          `https://en.wikipedia.org/wiki/${wiki}`,
          positions[i][0],
          positions[i][1],
        ],
      );
    }
  }
}
