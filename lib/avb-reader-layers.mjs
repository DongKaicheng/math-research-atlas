import {localReaderLayers} from './avb-local-reader-layers.mjs';
import {globalReaderLayers} from './avb-global-reader-layers.mjs';

export const readerLayers = [...localReaderLayers, ...globalReaderLayers];
export const layerForTopic = new Map(readerLayers.flatMap(layer => layer.topics.map(topic => [topic, layer])));
export const definitionAnchor = definition => 'def-' + definition.id;

// Fragments from the preceding reading edition remain entry points to the same mathematics.
export const earlierSubjects = {
  'green-secondary': ['divisors-and-metrics', 'secondary-classes'],
  'local-intersections': ['proper-images'],
  'adelic-objects': ['one-global-relation'],
  'metric-riemann-roch': ['riemann-roch-isometry'],
  'controlled-limits': ['variation-and-limits'],
};
