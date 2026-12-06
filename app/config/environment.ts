const ENV = {
  modulePrefix: 'jungfrau-kung-fare',
  environment: import.meta.env.DEV ? 'development' : 'production',
  rootURL: import.meta.env.BASE_URL,
  locationType: 'history',
  EmberENV: {},
  APP: {} as Record<string, unknown>,
};

export default ENV;
