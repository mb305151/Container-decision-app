// src/model.ts

export type CriterionId =
  | 'team_experience'
  | 'operational_budget'
  | 'scalability'
  | 'infrastructure_control'
  | 'ease_of_use'
  | 'security_compliance'
  | 'time_to_market'
  | 'idle_cost_sensitivity'
  | 'portability';

export interface Criterion {
  id: CriterionId;
  name: string;
  description: string;
}

export const CRITERIA: Criterion[] = [
  {
    id: 'team_experience',
    name: 'Doświadczenie zespołu',
    description:
      'Jak ważne jest, aby narzędzie było dopasowane do obecnych kompetencji zespołu (kontenery, Kubernetes, DevOps).'
  },
  {
    id: 'operational_budget',
    name: 'Budżet operacyjny',
    description:
      'Jak ważne są niskie koszty utrzymania infrastruktury i pracy zespołu operacyjnego?'
  },
  {
    id: 'scalability',
    name: 'Skalowalność',
    description:
      'Jak ważna jest możliwość obsługi dużego lub szybko rosnącego ruchu?'
  },
  {
    id: 'infrastructure_control',
    name: 'Kontrola nad infrastrukturą',
    description:
      'Jak ważna jest szczegółowa kontrola nad siecią, storage i konfiguracją środowiska'
  },
  {
    id: 'ease_of_use',
    name: 'Łatwość użycia',
    description:
      'Jak ważna jest prostota konfiguracji i codziennej pracy z platformą?'
  },
  {
    id: 'security_compliance',
    name: 'Bezpieczeństwo / Compliance',
    description:
      'Jak ważne są wymagania bezpieczeństwa, audytu i zgodności z regulacjami?'
  },
  {
    id: 'time_to_market',
    name: 'Time-to-market',
    description:
      'Jak ważna jest szybkość wdrażania nowych funkcji i zmian w aplikacji?'
  },
  {
    id: 'idle_cost_sensitivity',
    name: 'Czułość na koszty idle',
    description:
      'Jak ważne jest ograniczanie kosztów przy niskim lub zerowym ruchu (np. scale-to-zero)?'
  },
  {
    id: 'portability',
    name: 'Portowalność',
    description:
      'Jak ważne jest unikanie vendor lock-in i możliwość migracji między dostawcami?'
  }
];

export type ProfileId =
  | 'http_api'
  | 'batch'
  | 'event_driven'
  | 'edge'
  | 'stateful';

export interface Profile {
  id: ProfileId;
  name: string;
  description: string;
}

export const PROFILES: Profile[] = [
  {
    id: 'http_api',
    name: 'HTTP API / aplikacja webowa',
    description:
      'Klasyczne usługi HTTP, REST/GraphQL, serwisy webowe i mikrousługi bezstanowe.'
  },
  {
    id: 'batch',
    name: 'Zadania wsadowe',
    description:
      'Joby uruchamiane okresowo, pipeline’y danych, przetwarzanie wsadowe.'
  },
  {
    id: 'event_driven',
    name: 'Event-driven',
    description:
      'Usługi reagujące na zdarzenia, kolejki, strumienie, pub/sub.'
  },
  {
    id: 'edge',
    name: 'Edge / ograniczone zasoby',
    description:
      'Środowiska z małą ilością zasobów, blisko urządzeń końcowych (np. IoT).'
  },
  {
    id: 'stateful',
    name: 'Obciążenia stanowe',
    description:
      'Bazy danych, systemy wymagające trwałego stanu i stabilnej pamięci masowej.'
  }
];

export type ToolCategory =
  | 'silnik'
  | 'orkiestracja'
  | 'kubernetes'
  | 'serverless';

export type ToolId =
  | 'docker'
  | 'podman'
  | 'docker_swarm'
  | 'nomad'
  | 'kubernetes'
  | 'k3s'
  | 'microk8s'
  | 'managed_kubernetes'
  | 'aws_fargate'
  | 'gcp_cloud_run'
  | 'azure_container_apps';

export interface Tool {
  id: ToolId;
  name: string;
  category: ToolCategory;
  baseScores: Record<CriterionId, number>; // 1–10
  profileAdjustments: Partial<Record<ProfileId, number>>; // bonusy / kary
  notes?: string;
}

export const TOOLS: Tool[] = [
  {
    id: 'docker',
    name: 'Docker (single-node)',
    category: 'silnik',
    baseScores: {
      team_experience: 9,
      operational_budget: 9,
      scalability: 4,
      infrastructure_control: 9,
      ease_of_use: 9,
      security_compliance: 7,
      time_to_market: 8,
      idle_cost_sensitivity: 4,
      portability: 9
    },
    profileAdjustments: {
      http_api: 0.5,
      batch: 0.5,
      edge: -0.25
    },
    notes:
      'Klasyczny silnik kontenerów – dobry dla prostszych środowisk i pojedynczych hostów.'
  },
  {
    id: 'podman',
    name: 'Podman (single-node, rootless)',
    category: 'silnik',
    baseScores: {
      team_experience: 8,
      operational_budget: 9,
      scalability: 4,
      infrastructure_control: 9,
      ease_of_use: 8,
      security_compliance: 8,
      time_to_market: 8,
      idle_cost_sensitivity: 4,
      portability: 9
    },
    profileAdjustments: {
      http_api: 0.5,
      batch: 0.5,
      edge: 0.5,
      stateful: 0.5
    },
    notes:
      'Alternatywa dla Dockera z trybem rootless, często wybierana tam, gdzie priorytetem jest bezpieczeństwo.'
  },
  {
    id: 'docker_swarm',
    name: 'Docker Swarm',
    category: 'orkiestracja',
    baseScores: {
      team_experience: 8,
      operational_budget: 8,
      scalability: 7,
      infrastructure_control: 8,
      ease_of_use: 8,
      security_compliance: 7,
      time_to_market: 8,
      idle_cost_sensitivity: 5,
      portability: 9
    },
    profileAdjustments: {
      http_api: 1.0,
      batch: 0.5,
      event_driven: 0.5
    },
    notes:
      'Prostsza orkiestracja dla zespołów, które już dobrze czują się w ekosystemie Dockera.'
  },
  {
    id: 'nomad',
    name: 'HashiCorp Nomad',
    category: 'orkiestracja',
    baseScores: {
      team_experience: 7,
      operational_budget: 8,
      scalability: 8,
      infrastructure_control: 9,
      ease_of_use: 7,
      security_compliance: 8,
      time_to_market: 7,
      idle_cost_sensitivity: 5,
      portability: 9
    },
    profileAdjustments: {
      batch: 1.5,
      event_driven: 1.0,
      stateful: 0.5,
	  edge: 0.25
    },
    notes:
      'Lekki system orkiestracji, który obsługuje nie tylko kontenery, ale też inne typy obciążeń.'
  },
  {
    id: 'kubernetes',
    name: 'Kubernetes (samodzielnie zarządzany)',
    category: 'kubernetes',
    baseScores: {
      team_experience: 3,
      operational_budget: 6,
      scalability: 10,
      infrastructure_control: 10,
      ease_of_use: 3,
      security_compliance: 9,
      time_to_market: 6,
      idle_cost_sensitivity: 5,
      portability: 9
    },
    profileAdjustments: {
      http_api: 1.5,
      batch: 1.0,
      event_driven: 1.0,
      stateful: 1.0
    },
    notes:
      'Standard de facto dla dużych klastrów – duże możliwości, ale wysoki próg wejścia i spory nakład operacyjny.'
  },
  {
  id: 'k3s',
  name: 'K3s (lekki Kubernetes)',
  category: 'kubernetes',
  baseScores: {
    team_experience: 7,
    operational_budget: 8,
    scalability: 7,
    infrastructure_control: 8,
    ease_of_use: 7,      // było 8
    security_compliance: 7,
    time_to_market: 8,
    idle_cost_sensitivity: 6,
    portability: 9
  },
  profileAdjustments: {
    edge: 1.5,
    http_api: 0.5,
    batch: 0.25,
    stateful: 0.5       // nowy, lekki bonus dla obciążeń stanowowych
  },
  notes: 'Odchudzony Kubernetes dla edge i środowisk z ograniczonymi zasobami.'
},
{
  id: 'microk8s',
  name: 'MicroK8s',
  category: 'kubernetes',
  baseScores: {
    team_experience: 7,
    operational_budget: 8,
    scalability: 6,
    infrastructure_control: 8,
    ease_of_use: 6,      // było 7
    security_compliance: 7,
    time_to_market: 8,
    idle_cost_sensitivity: 6,
    portability: 9
  },
  profileAdjustments: {
    edge: 1.0,
    http_api: 0.5
  },
  notes: 'Kubernetes od Canonical – często używany jako lokalne środowisko lub mały klaster produkcyjny.'
},

  {
    id: 'managed_kubernetes',
    name: 'Zarządzany Kubernetes (GKE / AKS / EKS)',
    category: 'kubernetes',
    baseScores: {
      team_experience: 6,
      operational_budget: 7,
      scalability: 10,
      infrastructure_control: 8,
      ease_of_use: 7,
      security_compliance: 8,
      time_to_market: 8,
      idle_cost_sensitivity: 6,
      portability: 7
    },
    profileAdjustments: {
      http_api: 1.5,
      batch: 0.5,
      event_driven: 0.5,
	  edge: -0.5
    },
    notes:
      'Płaszczyzna sterowania w chmurze, kompromis między elastycznością a wygodą.'
  },
  {
    id: 'aws_fargate',
    name: 'AWS Fargate',
    category: 'serverless',
    baseScores: {
      team_experience: 8,
      operational_budget: 7,
      scalability: 9,
      infrastructure_control: 5,
      ease_of_use: 8,
      security_compliance: 8,
      time_to_market: 9,
      idle_cost_sensitivity: 8,
      portability: 4
    },
    profileAdjustments: {
      http_api: 1.0,
      batch: 1.0,
      event_driven: 1.0,
	  edge: -0.5,      
	  stateful: -0.5   
    },
    notes:
      'Serverless dla kontenerów w AWS – brak zarządzania węzłami, ale silne powiązanie z chmurą.'
  },
  {
    id: 'gcp_cloud_run',
    name: 'Google Cloud Run',
    category: 'serverless',
    baseScores: {
      team_experience: 9,
      operational_budget: 7,
      scalability: 9,
      infrastructure_control: 4,
      ease_of_use: 9,
      security_compliance: 8,
      time_to_market: 10,
      idle_cost_sensitivity: 9,
      portability: 3
    },
    profileAdjustments: {
      http_api: 1.0,
      event_driven: 1.5,
	  batch: -0.25,         
	  edge: -0.75,          
	  stateful: -0.75       
    },
    notes:
      'HTTP serverless dla kontenerów z możliwością skalowania do zera – bardzo szybki start projektów.'
  },
  {
    id: 'azure_container_apps',
    name: 'Azure Container Apps',
    category: 'serverless',
    baseScores: {
      team_experience: 8,
      operational_budget: 7,
      scalability: 8,
      infrastructure_control: 4,
      ease_of_use: 8,
      security_compliance: 8,
      time_to_market: 9,
      idle_cost_sensitivity: 8,
      portability: 3
    },
    profileAdjustments: {
      http_api: 1.0,
      event_driven: 1.0
    },
    notes:
      'Platforma serverless dla kontenerów na Azure, ukrywająca większość szczegółów Kubernetesa.'
  }
];

export type RawWeights = Record<CriterionId, number>;

export interface ToolScore {
  tool: Tool;
  baseScore: number;
  profileAdjustment: number;
  finalScore: number;
}

export function normaliseWeights(
  raw: RawWeights
): Record<CriterionId, number> {
  const values = Object.values(raw);
  const sum = values.reduce((acc, v) => acc + v, 0);

  const result: Record<CriterionId, number> = {} as Record<
    CriterionId,
    number
  >;

  if (sum <= 0) {
    const equal = 1 / CRITERIA.length;
    CRITERIA.forEach((c) => {
      result[c.id] = equal;
    });
    return result;
  }

  CRITERIA.forEach((c) => {
    result[c.id] = raw[c.id] / sum;
  });

  return result;
}

export function computeScores(
  rawWeights: RawWeights,
  selectedProfile: ProfileId | null
): ToolScore[] {
  const weights = normaliseWeights(rawWeights);

  const scores: ToolScore[] = TOOLS.map((tool) => {
    let baseScore = 0;

    (Object.keys(weights) as CriterionId[]).forEach((criterionId) => {
      baseScore += weights[criterionId] * tool.baseScores[criterionId];
    });

    const profileAdjustment =
      selectedProfile && tool.profileAdjustments[selectedProfile]
        ? tool.profileAdjustments[selectedProfile]!
        : 0;

    const finalScore = baseScore + profileAdjustment;

    return {
      tool,
      baseScore,
      profileAdjustment,
      finalScore
    };
  });

  scores.sort((a, b) => b.finalScore - a.finalScore);
  return scores;
}
