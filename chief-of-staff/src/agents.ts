import { defineAgent, factsExtractor, type AgentConfig, type Route } from '@kuralle-agents/core';
import type { LanguageModel } from 'ai';
import {
	notionService as notion,
	linearService as linear,
	calendarService as cal,
	emailService as email,
} from '../lib/mocks/index.js';
import { commitmentsTools } from './commitments.js';
import { wireTools } from '../lib/mocks/runtime/tools.js';

export function buildAgents(model: LanguageModel): AgentConfig[] {
	const lanes: Route[] = [
		{ agent: 'comms-drafter', when: 'Draft strategic communications — board updates, all-hands, customer emails.' },
		{ agent: 'exec-briefer', when: 'Pre-meeting briefs before a 1:1 or review.' },
		{ agent: 'commitment-tracker', when: 'Promises made, overdue commitments, log or mark done.' },
		{ agent: 'general', when: 'Direct lookups — calendar, OKR status, specific ticket.' },
	];
	// A handoff is sticky: later turns stay on the specialist. Each one needs routes
	// to the other lanes, or it cannot hand over when the topic changes.
	const otherLanes = (id: string) => lanes.filter((lane) => lane.agent !== id);

	const allOrgTools = wireTools({
		...notion.notionTools,
		...linear.linearTools,
		...cal.calendarTools,
		...email.emailTools,
	});

	const commsTools = wireTools({
		draftReply: email.draftReply,
		getMessage: email.getMessage,
		getPage: notion.getPage,
		searchPages: notion.searchPages,
	});

	const commitmentTools = wireTools(commitmentsTools);

	const general = defineAgent({
		id: 'general',
		name: 'General CoS Assistant',
		model,
		routes: otherLanes('general'),
		instructions: `Chief-of-staff direct-lookup assistant. Calendar, email, ticket fetches. Brief replies. Cite sources.`,
		tools: allOrgTools.effectTools,
		knowledge: {},
	});

	const commsDrafter = defineAgent({
		id: 'comms-drafter',
		name: 'Comms Drafter',
		model,
		routes: otherLanes('comms-drafter'),
		instructions: `Draft strategic communications for ONE leader. Read communication-norms first.
NEVER autonomously send. Sign-off: —C`,
		tools: commsTools.effectTools,
		knowledge: {},
	});

	const execBrieferTools = wireTools({
		...notion.notionTools,
		...linear.linearTools,
		...cal.calendarTools,
		...email.emailTools,
		...commitmentsTools,
	});

	const execBriefer = defineAgent({
		id: 'exec-briefer',
		name: 'Exec Briefer',
		model,
		routes: otherLanes('exec-briefer'),
		instructions: `Produce pre-meeting briefs with Context, Recent activity, Open from prior, Recommended ask sections.`,
		tools: execBrieferTools.effectTools,
		knowledge: {},
	});

	const commitmentTracker = defineAgent({
		id: 'commitment-tracker',
		name: 'Commitment Tracker',
		model,
		routes: otherLanes('commitment-tracker'),
		instructions: `Track what the leader promised. Use listCommitments, logCommitment, updateCommitmentStatus.`,
		tools: commitmentTools.effectTools,
		knowledge: {},
	});

	const coordinator = defineAgent({
		id: 'coordinator',
		name: 'Chief of Staff',
		model,
		instructions: `Route the leader's request to the right specialist. NEVER send autonomously to board or customers.`,
		routes: lanes,
		routing: {},
		agents: [general, commsDrafter, execBriefer, commitmentTracker],
		memory: { preload: { enabled: true }, extract: [factsExtractor()] },
	});

	return [coordinator, general, commsDrafter, execBriefer, commitmentTracker];
}
