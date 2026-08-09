/**
 * The You Are Here Feature Types & Context Interfaces
 */

export interface LocationInfo {
  city: string;
  region?: string;
  country: string;
  latitudeApprox: number;
  longitudeApprox: number;
  timezone: string;
  displayName: string;
  isApproximateGeo: boolean;
}

export interface WeatherInfo {
  temperatureC: number;
  temperatureF: number;
  humidityPercentage: number;
  windSpeedKmh: number;
  weatherCondition: string;
  sunriseTime: string;
  sunsetTime: string;
  sourceAttribution: string;
}

export interface TemporalInfo {
  localDate: string;
  localTime: string;
  dayOfWeek: string;
  timezoneName: string;
  utcOffset: string;
}

export interface ContextSynthesisData {
  city: string;
  country: string;
  synthesisTitle: string;
  philosophicalPerspective: string;
  spatialScalePerspective: string;
  temporalEraPerspective: string;
  userFocusSynthesis: string;
  keyReflection: string;
}

export interface ContextLayersData {
  now: TemporalInfo;
  here: LocationInfo;
  aroundYou?: WeatherInfo;
  thisPlace: {
    setting: string;
    historicalOverview: string;
    geographicalContext: string;
  };
  thisWorld: {
    technologicalEra: string;
    globalContext: string;
    planetaryScaleNote: string;
  };
  yourContext: {
    userGoal?: string;
    userFocus?: string;
  };
}

export interface YouAreHereSessionSummary {
  locationLabel: string;
  layersExploredCount: number;
  completedAt: string;
}

/**
 * Input payload stored on a restorable history session: the original
 * location/environment context needed to re-render the workspace
 * without re-fetching live data or re-running AI.
 */
export interface YouAreHereRestoreInput {
  city: string;
  country: string;
  userGoal: string;
  location: LocationInfo;
  weather?: WeatherInfo | null;
}
