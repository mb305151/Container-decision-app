// src/App.tsx

import { useMemo, useState } from 'react';
import type { ChangeEvent } from 'react';
import {
  CRITERIA,
  PROFILES,
  computeScores,
  type CriterionId,
  type ProfileId,
  type RawWeights,
  type Tool
} from './model';

import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
} from 'chart.js';
import type { ChartData, ChartOptions } from 'chart.js';
import { Radar } from 'react-chartjs-2';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

const initialRawWeights: RawWeights = {
  team_experience: 5,
  operational_budget: 5,
  scalability: 5,
  infrastructure_control: 5,
  ease_of_use: 5,
  security_compliance: 5,
  time_to_market: 5,
  idle_cost_sensitivity: 5,
  portability: 5
};

function formatCategory(category: Tool['category']): string {
  switch (category) {
    case 'silnik':
      return 'Silnik kontenerowy';
    case 'orkiestracja':
      return 'System orkiestracji';
    case 'kubernetes':
      return 'Kubernetes / dystrybucja';
    case 'serverless':
      return 'Serverless dla kontenerów';
    default:
      return category;
  }
}

function formatScore(value: number): string {
  return value.toFixed(2);
}

interface MatchRadarProps {
  labels: string[];
  userProfile: number[]; // 0–1
  toolProfile: number[]; // 0–1
  toolName: string;
}

function MatchRadar({
  labels,
  userProfile,
  toolProfile,
  toolName
}: MatchRadarProps) {
  const data: ChartData<'radar'> = {
    labels,
    datasets: [
      {
        label: 'Twój profil wymagań',
        data: userProfile,
        fill: true,
        backgroundColor: 'rgba(34,197,94,0.2)',
        borderColor: 'rgba(34,197,94,1)',
        borderWidth: 2,
        pointBackgroundColor: 'rgba(34,197,94,1)',
        pointRadius: 3
      },
      {
        label: `Profil narzędzia: ${toolName}`,
        data: toolProfile,
        fill: true,
        backgroundColor: 'rgba(59,130,246,0.2)',
        borderColor: 'rgba(59,130,246,1)',
        borderWidth: 2,
        pointBackgroundColor: 'rgba(59,130,246,1)',
        pointRadius: 3
      }
    ]
  };

  const options: ChartOptions<'radar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#e5e7eb',
          boxWidth: 14
        }
      },
      tooltip: {
        enabled: true
      }
    },
    scales: {
      r: {
        beginAtZero: true,
        min: 0,
        max: 1,
        ticks: {
          display: false,
          stepSize: 0.25
        },
        grid: {
          color: 'rgba(148,163,184,0.4)'
        },
        angleLines: {
          color: 'rgba(148,163,184,0.4)'
        },
        pointLabels: {
          color: '#e5e7eb',
          font: {
            size: 11
          }
        }
      }
    }
  };

  return (
    <div className="radar-wrapper">
      <div className="radar-header">
        <h2>Radar dopasowania</h2>
        <p className="panel-description">
          Porównanie Twojego profilu wymagań z profilem najlepiej ocenionego
          narzędzia.
        </p>
      </div>
      <div className="radar-chart">
        <Radar data={data} options={options} />
      </div>
    </div>
  );
}

function App() {
  const [rawWeights, setRawWeights] =
    useState<RawWeights>(initialRawWeights);
  const [selectedProfile, setSelectedProfile] =
    useState<ProfileId>('http_api');

  const totalRaw = useMemo(
    () => Object.values(rawWeights).reduce((acc, v) => acc + v, 0),
    [rawWeights]
  );

  const normalisedWeights = useMemo(() => {
    if (totalRaw <= 0) {
      const equal = 1 / CRITERIA.length;
      const weights: Record<CriterionId, number> = {} as Record<
        CriterionId,
        number
      >;
      CRITERIA.forEach((c) => {
        weights[c.id] = equal;
      });
      return weights;
    }
    const weights: Record<CriterionId, number> = {} as Record<
      CriterionId,
      number
    >;
    CRITERIA.forEach((c) => {
      weights[c.id] = rawWeights[c.id] / totalRaw;
    });
    return weights;
  }, [rawWeights, totalRaw]);

  const scores = useMemo(
    () => computeScores(rawWeights, selectedProfile),
    [rawWeights, selectedProfile]
  );

  const bestToolScore = scores[0] ?? null;

  const handleSliderChange = (
    criterionId: CriterionId,
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const value = Number(event.target.value);
    setRawWeights((prev) => ({
      ...prev,
      [criterionId]: value
    }));
  };

  const handleProfileChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value as ProfileId;
    setSelectedProfile(value);
  };

  const radarLabels = CRITERIA.map((c) => c.name);
  const userProfileValues = CRITERIA.map(
    (c) => Math.max(0, Math.min(10, rawWeights[c.id])) / 10
  );
  const toolProfileValues = bestToolScore
    ? CRITERIA.map(
        (c) =>
          Math.max(
            0,
            Math.min(10, bestToolScore.tool.baseScores[c.id])
          ) / 10
      )
    : CRITERIA.map(() => 0);

  return (
    <div className="app-root">
      <header className="app-header">
        <div className="app-header-inner">
          <div>
            <h1>Mechanizm wyboru narzędzi do konteneryzacji</h1>
            <p className="subtitle">
              Interaktywne narzędzie do porównywania Dockera, Kubernetesa,
              platform serverless i innych rozwiązań.
            </p>
          </div>
          {bestToolScore && (
            <div className="best-tool-pill">
              Aktualnie najwyżej ocenione:{' '}
              <span>{bestToolScore.tool.name}</span>
            </div>
          )}
        </div>
      </header>

      <main className="layout">
        <section className="panel criteria-panel">
          <div className="panel-header">
            <h2>Profil wymagań</h2>
            <p className="panel-description">
              Przesuń suwaki, aby opisać kontekst projektu. Im wyższa
              wartość, tym większy wpływ danego kryterium na ranking
              narzędzi.
            </p>
          </div>

          <div className="criteria-grid">
            {CRITERIA.map((criterion) => (
              <div key={criterion.id} className="criterion-card">
                <div className="criterion-top">
                  <div>
                    <div className="criterion-name">
                      {criterion.name}
                    </div>
                    <div className="criterion-description">
                      {criterion.description}
                    </div>
                  </div>
                  <div className="criterion-value">
                    {rawWeights[criterion.id]}
                  </div>
                </div>
                <input
                  className="criterion-slider"
                  type="range"
                  min={0}
                  max={10}
                  step={1}
                  value={rawWeights[criterion.id]}
                  onChange={(e) =>
                    handleSliderChange(criterion.id, e)
                  }
                />
                <div className="criterion-weight">
                  Udział w decyzji:{' '}
                  {totalRaw > 0
                    ? `${Math.round(
                        normalisedWeights[criterion.id] * 100
                      )}%`
                    : '—'}
                </div>
              </div>
            ))}
          </div>

          <div className="weights-summary">
            <span>Suma surowych ocen: {totalRaw}</span>
            {totalRaw === 0 && (
              <span className="hint">
                Jeśli wszystkie suwaki są w pozycji 0, model przyjmuje
                równe znaczenie wszystkich kryteriów.
              </span>
            )}
          </div>
        </section>

        <section className="right-column">
          <div className="panel radar-panel">
            {bestToolScore ? (
              <MatchRadar
                labels={radarLabels}
                userProfile={userProfileValues}
                toolProfile={toolProfileValues}
                toolName={bestToolScore.tool.name}
              />
            ) : (
              <p>Brak danych do wizualizacji radaru.</p>
            )}
          </div>

          <div className="panel results-panel">
            <div className="results-header">
              <div>
                <h2>Profil obciążenia i ranking narzędzi</h2>
                <p className="panel-description">
                  Wybierz typ aplikacji. Ranking aktualizuje się
                  automatycznie po zmianie profilu lub suwaków.
                </p>
              </div>
              <div className="profile-select">
                <label htmlFor="profile-select">
                  Profil obciążenia
                </label>
                <select
                  id="profile-select"
                  value={selectedProfile}
                  onChange={handleProfileChange}
                >
                  {PROFILES.map((profile) => (
                    <option key={profile.id} value={profile.id}>
                      {profile.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="profile-description">
              {
                PROFILES.find((p) => p.id === selectedProfile)
                  ?.description
              }
            </div>

            <div className="results-table-wrapper">
              <table className="results-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Narzędzie</th>
                    <th>Kategoria</th>
                    <th>Wynik bazowy</th>
                    <th>Korekta profilu</th>
                    <th>Wynik łączny</th>
                  </tr>
                </thead>
                <tbody>
                  {scores.map((row, index) => (
                    <tr key={row.tool.id}>
                      <td>{index + 1}</td>
                      <td>
                        <div className="tool-name">
                          {row.tool.name}
                        </div>
                        {row.tool.notes && (
                          <div className="tool-notes">
                            {row.tool.notes}
                          </div>
                        )}
                      </td>
                      <td>{formatCategory(row.tool.category)}</td>
                      <td>{formatScore(row.baseScore)}</td>
                      <td>
                        {row.profileAdjustment === 0
                          ? '0.00'
                          : formatScore(row.profileAdjustment)}
                      </td>
                      <td className="score-final">
                        {formatScore(row.finalScore)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="footnote">
              Ranking ma charakter pomocniczy. Model porządkuje
              informacje na temat narzędzi na podstawie zadanych
              kryteriów i profilu obciążenia, ale nie zastępuje pełnej
              analizy architektury systemu.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
