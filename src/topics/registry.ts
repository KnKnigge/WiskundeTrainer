import type { Topic } from '../core/topic';
import { equationsTopic } from './equations';
import { goniometryTopic } from './goniometry';
import { numbersTopic } from './numbers';
import { pythagorasTopic } from './pythagoras';

/** All playable topics, by id (used in the address: oefenen?onderwerp=<id>). */
export const TOPICS: Record<string, Topic<any, string>> = {
  [pythagorasTopic.id]: pythagorasTopic,
  [goniometryTopic.id]: goniometryTopic,
  [equationsTopic.id]: equationsTopic,
  [numbersTopic.id]: numbersTopic,
};
