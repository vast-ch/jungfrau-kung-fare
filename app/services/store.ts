import { useRecommendedStore } from '@warp-drive/core';
import { JSONAPICache } from '@warp-drive/json-api';

// Not used by the calculator yet: the price lists are typed modules in
// app/pricing/seasons. Here for when a season's prices come from a JSON:API
// document instead (see README, "Adding a season").
const Store = useRecommendedStore({
  cache: JSONAPICache,
  schemas: [],
});

type Store = InstanceType<typeof Store>;

export default Store;
