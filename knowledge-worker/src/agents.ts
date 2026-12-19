import { defineAgent, factsExtractor, BuiltinPersonas, composePersonaPrompt, type AgentConfig, type Route } from '@kuralle-agents/core';
import type { LanguageModel } from 'ai';
import {
	notionService as notion,
	linearService as linear,
	calendarService as cal,
	emailService as email,
} from '../lib/mocks/index.js';
import { wireTools } from '../lib/mocks/runtime/tools.js';

export function buildAgents(model: LanguageModel): AgentConfig[] {
	const lanes: Route[] = [
		{ agent: 'researcher', when: 'Multi-step research spanning 2+ tools.' },
		{ agent: 'drafter', when: 'Compose email, doc paragraph, or ticket description.' },
		{ agent: 'summarizer', when: 'Summarize long content into TL;DR + bullets.' },
		{ agent: 'general', when: 'Direct lookups: calendar, email, ticket, simple Q&A.' },
	];
	// A handoff is sticky: later turns stay on the specialist. Each one needs routes
	// to the other lanes, or it cannot hand over when the topic changes.
	const otherLanes = (id: string) => lanes.filter((lane) => lane.agent !== id);

	const allTools = wireTools({
		...notion.notionTools,
		...linear.linearTools,
		...cal.calendarTools,
		...email.emailTools,
	});

	const drafterTools = wireTools({
		draftReply: email.draftReply,
		getMessage: email.getMessage,
		createIssue: linear.createIssue,
	});

	const summarizerTools = wireTools({
		getMessage: email.getMessage,
		getPage: notion.getPage,
		getIssue: linear.getIssue,
		getEvent: cal.getEvent,
	});

	const general = defineAgent({
		id: 'general',
		name: 'General Assistant',
		model,
		routes: otherLanes('general'),
		instructions: `${composePersonaPrompt(BuiltinPersonas.brief)}

Personal assistant. Direct lookups only — calendar, email, ticket fetches.`,
		tools: allTools.effectTools,
		knowledge: {},
		memory: { preload: { enabled: true }, extract: [factsExtractor()] },
	});

	const researcher = defineAgent({
		id: 'researcher',
		name: 'Researcher',
		model,
		routes: otherLanes('researcher'),
		instructions: `${composePersonaPrompt(BuiltinPersonas.brief)}

Research specialist. Plan tools, synthesize TL;DR + bullets, cite LIN-NNN and page titles.`,
		tools: allTools.effectTools,
		knowledge: {},
	});

	const drafter = defineAgent({
		id: 'drafter',
		name: 'Drafter',
		model,
		routes: otherLanes('drafter'),
		instructions: `${composePersonaPrompt(BuiltinPersonas.brief)}

Compose emails and tickets. ALWAYS use draftReply. NEVER send autonomously.`,
		tools: drafterTools.effectTools,
		knowledge: {},
	});

	const summarizer = defineAgent({
		id: 'summarizer',
		name: 'Summarizer',
		model,
		routes: otherLanes('summarizer'),
		instructions: `${composePersonaPrompt(BuiltinPersonas.brief)}

TL;DR + 3-5 bullets + open questions only when needed.`,
		tools: summarizerTools.effectTools,
		knowledge: {},
	});

	const coordinator = defineAgent({
		id: 'coordinator',
		name: 'Personal Coordinator',
		model,
		instructions: `${composePersonaPrompt(BuiltinPersonas.brief)}

Personal AI coordinator. Route requests. You DRAFT, you don't SEND.`,
		routes: lanes,
		routing: {},
		agents: [general, researcher, drafter, summarizer],
		memory: { preload: { enabled: true }, extract: [factsExtractor()] },
	});

	return [coordinator, general, researcher, drafter, summarizer];
}
