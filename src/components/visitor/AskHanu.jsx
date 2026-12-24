import React, { useEffect, useState } from 'react';
import { MessageCircleQuestion, Send, Phone } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { HanuPortrait } from './BotGuide';
import { TALK_NUMBER, TALK_TEL } from './TalkToUs';

const QUICK = [
  'What am I covered for?',
  'When is my cover?',
  'What is my certificate number?',
  'Where is my insurance card?',
  'How are my flights?',
  'Who is on this file?',
  'What do I do in an emergency?',
  'How do I reach the WorldTrips Member Portal?',
];
// __MORE__
