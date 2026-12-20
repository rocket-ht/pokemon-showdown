/**
 * Single-file in-memory GraalJS bundle entrypoint for Orbisforge / Unknown.
 *
 * Uses the fork's EngineBattle (bag items, capture, escape, trapping state, host closes)
 * and static Gen 9 data tables so GraalJS runs 100% in-memory with IOAccess.NONE.
 *
 * Exposes globalThis.unknownShowdown:
 *   - startBattle(callback, battleId, formatJson, sidesJson)
 *   - sendBattleMessage(battleId, lines)
 *   - endBattle(battleId)
 *   - syncAssets(speciesJson, movesJson, abilitiesJson, typesJson, itemsJson)
 *   - ping()
 */

import { Dex, toID } from '../sim/dex';
import { EngineBattle, rosters } from '../sim/engine-battle-stream';
import { compileBattleEffects, compileMoveMechanics, type BattleEffectSpec } from './custom-effects';

// Static imports of base data so Showdown runs 100% in-memory with zero fs I/O.
import * as AbilitiesData from '../data/abilities';
import * as AliasesData from '../data/aliases';
import * as ConditionsData from '../data/conditions';
import * as FormatsData from '../data/formats-data';
import * as ItemsData from '../data/items';
import * as LearnsetsData from '../data/learnsets';
import * as MovesData from '../data/moves';
import * as NaturesData from '../data/natures';
import * as PokedexData from '../data/pokedex';
import * as PokemonGoData from '../data/pokemongo';
import * as RulesetsData from '../data/rulesets';
import * as ScriptsData from '../data/scripts';
import * as TypeChartData from '../data/typechart';

const DATA_BY_TYPE: Record<string, any> = {
	Abilities: (AbilitiesData as any).Abilities,
	Conditions: (ConditionsData as any).Conditions,
	FormatsData: (FormatsData as any).FormatsData,
	Items: (ItemsData as any).Items,
	Learnsets: (LearnsetsData as any).Learnsets,
	Moves: (MovesData as any).Moves,
	Natures: (NaturesData as any).Natures,
	Pokedex: (PokedexData as any).Pokedex,
	PokemonGoData: (PokemonGoData as any).PokemonGoData,
	Rulesets: (RulesetsData as any).Rulesets,
	Scripts: (ScriptsData as any).Scripts,
	TypeChart: (TypeChartData as any).TypeChart,
};

// Patch ModdedDex data loading to resolve from our static in-memory map (no fs / dynamic require).
const ModdedDexProto = Object.getPrototypeOf(Dex);

ModdedDexProto.includeMods = function () {
	this.modsLoaded = true;
	return this;
};

ModdedDexProto.includeFormats = function () {
	this.formats.rulesetsLoaded = true;
	return this;
};

const DexFormatsProto = Object.getPrototypeOf(Dex.formats);
DexFormatsProto.load = function () {
	this.rulesetsLoaded = true;
	if (!this.rulesetCache) this.rulesetCache = new Map();
	return this;
};
DexFormatsProto.all = function () {
	return [];
};

ModdedDexProto.loadDataFile = function (_basePath: string, dataType: string) {
	return DATA_BY_TYPE[dataType] || {};
};

ModdedDexProto.loadTextData = function () {
	return {
		Pokedex: {},
		Tags: {},
		Moves: {},
		Abilities: {},
		Items: {},
		Default: {},
	};
};

ModdedDexProto.getDescs = function () {
	return { desc: '', shortDesc: '' };
};

ModdedDexProto.loadAliases = function () {
	if (!this.isBase) return Dex.loadAliases();
	if (this.aliases) return this.aliases;
	const aliases = new Map<string, string>();
	const exported = AliasesData as any;
	if (exported?.Aliases) {
		for (const [alias, target] of Object.entries(exported.Aliases)) {
			aliases.set(alias, toID(target as string));
		}
	}
	this.aliases = aliases;
	this.fuzzyAliases = new Map();
	return this.aliases;
};

// Preload base data once at bundle evaluation time.
Dex.includeData();

type SlotId = 'p1' | 'p2' | 'p3' | 'p4';

interface SideSpec {
	slot: SlotId;
	name: string;
	isWild?: boolean;
	team: PokemonSpec[];
}

interface PokemonSpec {
	id?: string;
	name?: string;
	species: string;
	item?: string;
	ability: string;
	moves: string[];
	nature: string;
	gender?: string;
	evs: { hp: number, atk: number, def: number, spa: number, spd: number, spe: number };
	ivs: { hp: number, atk: number, def: number, spa: number, spd: number, spe: number };
	level: number;
	happiness?: number;
	shiny?: boolean;
	currentHp?: number;
	status?: string;
	movePps?: Record<string, number>;
}

interface BattleCallback {
	onMessage(battleId: string, type: string, data: string): void;
}

const activeBattles = new Map<string, { battle: EngineBattle, callback: BattleCallback }>();

function applyInitialPokemonState(side: any, teamSpec: PokemonSpec[]) {
	if (!side) return;

	const roster: { id: string, pokemon: any }[] = [];
	for (let i = 0; i < Math.min(side.pokemon.length, teamSpec.length); i++) {
		const mon = side.pokemon[i];
		const spec = teamSpec[i];
		if (!mon || !spec) continue;

		const pokemonId = spec.id?.trim() ? spec.id : `${side.id}:${i + 1}`;
		roster.push({ id: pokemonId, pokemon: mon });

		if (typeof spec.currentHp === 'number' && spec.currentHp >= 0) {
			mon.hp = Math.min(spec.currentHp, mon.maxhp);
			if (mon.hp === 0) {
				mon.fainted = true;
				mon.status = 'fnt' as any;
			}
		}

		if (spec.status && !mon.fainted) {
			mon.status = toID(spec.status) as any;
			mon.statusState = { id: mon.status, target: mon };
		}

		if (spec.movePps) {
			for (const moveSlot of mon.moveSlots) {
				const overridePp = spec.movePps[moveSlot.id];
				if (typeof overridePp === 'number' && overridePp >= 0) {
					moveSlot.pp = Math.min(overridePp, moveSlot.maxpp);
				}
			}
			for (const baseSlot of mon.baseMoveSlots) {
				const overridePp = spec.movePps[baseSlot.id];
				if (typeof overridePp === 'number' && overridePp >= 0) {
					baseSlot.pp = Math.min(overridePp, baseSlot.maxpp);
				}
			}
		}

		if (spec.id) {
			const originalGetSwitchRequestData = mon.getSwitchRequestData.bind(mon);
			mon.getSwitchRequestData = (forAlly?: boolean) => ({
				...originalGetSwitchRequestData(forAlly),
				pokemonId,
			});
		}
	}

	rosters.set(side, roster);
	side.pokemonLeft = side.pokemon.filter((mon: any) => !mon.fainted).length;
}

function resolveWildSide(parsedFormat: any, sides: SideSpec[]): SlotId | undefined {
	if (typeof parsedFormat?.wildSide === 'string') {
		return parsedFormat.wildSide as SlotId;
	}
	const explicitWild = sides.find(side => side.isWild);
	if (explicitWild) return explicitWild.slot;
	if (sides.length === 2 && sides[1].name === 'Wild') return sides[1].slot;
	return undefined;
}

function startBattle(
	callback: BattleCallback,
	battleId: string,
	formatJson: string,
	sidesJson: string
) {
	const parsedFormat = JSON.parse(formatJson);
	const formatObj = new Dex.Format(parsedFormat);
	const sides: SideSpec[] = JSON.parse(sidesJson);
	const wildSide = resolveWildSide(parsedFormat, sides);

	const battle = new EngineBattle(
		{
			format: formatObj,
			formatid: formatObj.id,
			send: (type: string, data: string | string[]) => {
				const payload = Array.isArray(data) ? data.join('\n') : String(data);
				callback.onMessage(battleId, type, payload);
				if (type === 'end') {
					activeBattles.delete(battleId);
				}
			},
		},
		Dex,
		wildSide
	);

	activeBattles.set(battleId, { battle, callback });

	const teamSpecsBySideIndex = new Map<number, PokemonSpec[]>();
	for (const side of sides) {
		teamSpecsBySideIndex.set(Number(side.slot.slice(1)) - 1, side.team);
	}

	// Apply pre-battle HP, fainted state, status, PP, roster IDs, and pokemonId inside createSide()
	// so every side has its true initial state BEFORE setPlayer() triggers battle.start().
	const originalCreateSide = (battle as any).createSide.bind(battle);
	(battle as any).createSide = (slotNum: number, options: any) => {
		const createdSide = originalCreateSide(slotNum, options);
		const teamSpec = teamSpecsBySideIndex.get(slotNum);
		if (teamSpec) {
			applyInitialPokemonState(createdSide, teamSpec);
		}
		return createdSide;
	};

	for (const side of sides) {
		battle.setPlayer(side.slot, {
			name: side.name,
			team: side.team,
		} as any);
	}

	// Showdown's "start" action resets side.pokemonLeft = side.pokemon.length;
	// restore the true count of non-fainted Pokémon on every side before turn 1.
	for (const side of battle.sides) {
		if (side) {
			side.pokemonLeft = side.pokemon.filter((mon: any) => !mon.fainted).length;
		}
	}

	battle.sendUpdates();
}

function sendBattleMessage(battleId: string, lines: string[] | Iterable<string>) {
	const entry = activeBattles.get(battleId);
	if (!entry) return;
	const { battle, callback } = entry;

	for (const rawLine of lines) {
		const line = String(rawLine).trim();
		if (!line.startsWith('>')) continue;
		const spaceIdx = line.indexOf(' ');
		const type = spaceIdx === -1 ? line.slice(1) : line.slice(1, spaceIdx);
		const message = spaceIdx === -1 ? '' : line.slice(spaceIdx + 1);

		switch (type) {
		case 'p1':
		case 'p2':
		case 'p3':
		case 'p4':
			if (message === 'undo') {
				battle.undoChoice(type);
			} else {
				battle.choose(type, message);
			}
			break;
		case 'useitem': {
			const result = battle.useBagItem(JSON.parse(message));
			callback.onMessage(battleId, 'bagitem', JSON.stringify(result));
			break;
		}
		case 'trapstate': {
			const state = battle.getTrappingState();
			callback.onMessage(battleId, 'trapstate', JSON.stringify(state));
			break;
		}
		case 'escape': {
			const reason = battle.confirmEscape(message);
			if (reason) {
				callback.onMessage(battleId, 'escape', JSON.stringify({ side: message, applied: false, reason }));
			}
			break;
		}
		case 'capture': {
			const match = /^(p[1-4]) ([^\s]+)$/.exec(message);
			if (match) {
				battle.capturePokemon(match[1] as SlotId, match[2]);
			}
			break;
		}
		case 'forcewin':
		case 'forcetie':
		case 'forcelose':
			battle.closeFromHost(type, message);
			break;
		default:
			break;
		}
	}

	battle.sendUpdates();
}

function endBattle(battleId: string) {
	const entry = activeBattles.get(battleId);
	if (entry) {
		activeBattles.delete(battleId);
		entry.battle.destroy();
	}
}

function toShowdownTypeName(raw: string): string {
	const id = toID(raw);
	return id ? id.charAt(0).toUpperCase() + id.slice(1) : '';
}

function syncAssets(
	speciesJson: string,
	movesJson: string,
	abilitiesJson: string,
	typesJson?: string,
	itemsJson?: string
) {
	const data = Dex.data;

	if (typesJson) {
		const typeOverrides: Record<string, {
			weaknesses?: string[],
			resistances?: string[],
			immunities?: string[],
		}> = JSON.parse(typesJson);

		for (const [rawId, entry] of Object.entries(typeOverrides)) {
			const id = toID(rawId);
			if (!id) continue;
			const existing = data.TypeChart[id];
			const damageTaken: Record<string, number> = {};

			// Preserve Showdown's built-in lowercase status/effect immunities (e.g. brn, par, prankster, powder).
			if (existing?.damageTaken) {
				for (const [key, value] of Object.entries(existing.damageTaken)) {
					if (/^[a-z]/.test(key)) {
						damageTaken[key] = value;
					}
				}
			}

			for (const weak of entry.weaknesses ?? []) {
				const typeName = toShowdownTypeName(weak);
				if (typeName) damageTaken[typeName] = 1;
			}
			for (const resist of entry.resistances ?? []) {
				const typeName = toShowdownTypeName(resist);
				if (typeName && damageTaken[typeName] === undefined) damageTaken[typeName] = 2;
			}
			for (const immune of entry.immunities ?? []) {
				const typeName = toShowdownTypeName(immune);
				if (typeName) damageTaken[typeName] = 3;
			}

			data.TypeChart[id] = existing ? { ...existing, damageTaken } : { damageTaken };
			(Dex.types as any).typeCache?.delete?.(id);
		}
		(Dex.types as any).allCache = null;
		(Dex.types as any).namesCache = null;
	}

	if (speciesJson) {
		const speciesOverrides: Record<string, any> = JSON.parse(speciesJson);
		for (const [rawId, entry] of Object.entries(speciesOverrides)) {
			const id = toID(rawId);
			const existing = data.Pokedex[id];
			data.Pokedex[id] = existing ? { ...existing, ...entry } : entry;
			(Dex.species as any).speciesCache?.delete?.(id);
		}
	}

	if (movesJson) {
		const moveOverrides: Record<string, any> = JSON.parse(movesJson);
		for (const [rawId, entry] of Object.entries(moveOverrides)) {
			const id = toID(rawId);
			const existing = data.Moves[id];
			const {
				dynamicPower,
				dynamicDamage,
				removesItem,
				breaksScreens,
				clearsHazards,
				clearsTerrain,
				resetsBoosts,
				swapsItems,
				splitsHp,
				curesTeamStatus,
				swapsSideConditions,
				...rest
			} = entry;
			const compiledMoveHooks = compileMoveMechanics({
				dynamicPower,
				dynamicDamage,
				removesItem,
				breaksScreens,
				clearsHazards,
				clearsTerrain,
				resetsBoosts,
				swapsItems,
				splitsHp,
				curesTeamStatus,
				swapsSideConditions,
			});
			if (existing) {
				const merged: any = { ...existing, ...rest };
				if (rest.secondaries) {
					delete merged.secondary;
				} else if (rest.secondary) {
					delete merged.secondaries;
				}
				if (dynamicPower) {
					delete merged.onBasePower;
					delete merged.basePowerCallback;
				}
				if (dynamicDamage) {
					delete merged.damageCallback;
				}
				data.Moves[id] = { ...merged, ...compiledMoveHooks };
			} else {
				data.Moves[id] = {
					num: 10000,
					target: 'normal',
					flags: { protect: 1, mirror: 1 },
					secondary: null,
					...rest,
					...compiledMoveHooks,
				};
			}
			(Dex.moves as any).moveCache?.delete?.(id);
		}
	}

	const stripCallbacks = (obj: Record<string, any>): Record<string, any> => {
		const clean: Record<string, any> = {};
		for (const [k, v] of Object.entries(obj)) {
			if (typeof v !== 'function' && !k.startsWith('on')) {
				clean[k] = v;
			}
		}
		return clean;
	};

	if (abilitiesJson) {
		const abilityOverrides: Record<string, any> = JSON.parse(abilitiesJson);
		for (const [rawId, entry] of Object.entries(abilityOverrides)) {
			const id = toID(rawId);
			const existing = data.Abilities[id];
			const hasCustomEffects = Array.isArray(entry.effects) && entry.effects.length > 0;
			const compiledHooks = hasCustomEffects ?
				compileBattleEffects(entry.effects as BattleEffectSpec[]) :
				{};
			const { effects: _ignored, ...rest } = entry;
			const base = existing ? (hasCustomEffects ? stripCallbacks(existing) : existing) : { num: 10000 };
			data.Abilities[id] = { ...base, ...rest, ...compiledHooks };
			(Dex.abilities as any).abilityCache?.delete?.(id);
		}
	}

	if (itemsJson) {
		const itemOverrides: Record<string, any> = JSON.parse(itemsJson);
		for (const [rawId, entry] of Object.entries(itemOverrides)) {
			const id = toID(rawId);
			const existing = data.Items[id];
			const hasCustomEffects = Array.isArray(entry.effects) && entry.effects.length > 0;
			const compiledHooks = hasCustomEffects ?
				compileBattleEffects(entry.effects as BattleEffectSpec[]) :
				{};
			const { effects: _ignored, unstealable, ...rest } = entry;
			const base = existing ?
				(hasCustomEffects ? stripCallbacks(existing) : existing) :
				{ num: 10000, gen: Dex.gen };
			const unstealableHook = unstealable ? { onTakeItem: false } : {};
			data.Items[id] = { ...base, ...rest, ...compiledHooks, ...unstealableHook };
			(Dex.items as any).itemCache?.delete?.(id);
		}
	}
}

function ping(): string {
	return `ok:gen${Dex.gen}:${Dex.species.get('bulbasaur').name}`;
}

(globalThis as any).unknownShowdown = {
	startBattle,
	sendBattleMessage,
	endBattle,
	syncAssets,
	ping,
};
