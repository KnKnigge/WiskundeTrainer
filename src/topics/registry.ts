import type { Topic } from '../core/topic';
import { pythagorasTopic } from './pythagoras';

/** All playable topics, by id (used in the address: oefenen.html?onderwerp=<id>). */
export const TOPICS: Record<string, Topic<any, string>> = {
  [pythagorasTopic.id]: pythagorasTopic,
};
