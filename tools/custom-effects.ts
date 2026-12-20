/**
 * Compiles declarative BattleEffect JSON specs (shared by custom Held Items and Abilities)
 * into Pokémon Showdown hook callbacks without modifying any upstream simulator files.
 */

import { toID } from '../sim/dex';

export interface EffectConditionSpec {
	moveType?: string;
	moveCategory?: 'Physical' | 'Special' | 'Status';
	moveFlag?: string;
	holderSpecies?: string;
	holderType?: string;
	notHolderType?: string;
	canEvolve?: boolean;
	maxBasePower?: number;
	foeType?: string;
	groundedFoeOnly?: boolean;
	superEffective?: boolean;
	notVeryEffective?: boolean;
	hasRecoil?: boolean;
	hasSecondaries?: boolean;
	movedLast?: boolean;
	targetJustSwitched?: boolean;
	foePoisoned?: boolean;
	fullHpOnly?: boolean;
	belowHpPercent?: number;
	weather?: string;
	terrain?: string;
	pseudoWeather?: string;
	status?: string;
	volatileStatus?: string;
	foeStatus?: string;
	contactOnly?: boolean;
}

export interface BattleEffectSpec {
	trigger:
		'ON_SWITCH_IN' | 'ON_SWITCH_OUT' | 'ON_ATTACK' | 'ON_AFTER_ATTACK' |
		'ON_DEFEND' | 'ON_CONTACT' | 'ON_KO' | 'ON_FAINT' | 'ON_FLINCH' |
		'ON_CRIT_TAKEN' | 'ON_THRESHOLD_CROSS' | 'ON_ITEM_LOST' | 'ON_FOE_BOOST' |
		'ON_STAT_DROP' | 'ON_HP_DROP' | 'ON_BERRY_EAT' | 'ON_ALLY_FAINT' |
		'ON_ZERO_PP' | 'ON_TURN_END' | 'PASSIVE';
	condition?: EffectConditionSpec;
	action:
		'MULTIPLY_POWER' | 'MULTIPLY_STAT' | 'MULTIPLY_ACCURACY' | 'MULTIPLY_STAB' |
		'MULTIPLY_CRIT_DAMAGE' | 'MULTIPLY_SECONDARY_CHANCE' | 'MULTIPLY_WEIGHT' |
		'MULTIPLY_DRAIN_HEAL' | 'MULTIPLY_BOOSTS' | 'INVERT_BOOSTS' |
		'MODIFY_CRIT_RATIO' | 'MODIFY_PRIORITY' | 'FORCE_CRIT' | 'NEVER_MISS' |
		'MAX_MULTI_HITS' | 'STRIP_SECONDARIES_AND_BOOST' | 'SKIP_CHARGE_TURN' |
		'GO_FIRST_IN_BRACKET' | 'GO_LAST_IN_BRACKET' | 'CHOICE_LOCK' |
		'CHANGE_MOVE_TYPE' | 'IGNORE_ABILITY_ON_ATTACK' | 'IGNORE_SCREENS_ON_ATTACK' |
		'IGNORE_GHOST_IMMUNITY' | 'BYPASS_PROTECT_ON_CONTACT' |
		'REMOVE_CONTACT_ON_ATTACK' | 'DISABLE_STATUS_MOVES' | 'BLOCK_PRIORITY_MOVES' |
		'SURVIVE_KO' | 'TRAP_FOE' | 'FORCE_SWITCH' | 'RESTORE_LOWERED_STATS' |
		'BOOST_RANDOM_STAT' | 'GROUND_HOLDER' | 'NEGATE_TYPE_IMMUNITY' |
		'PREVENT_ABILITY_CHANGE' | 'PREVENT_ITEM_REMOVAL' | 'PREVENT_FORCED_SWITCH' |
		'CONSUME_HELD_ITEM' | 'REFLECT_STATUS_MOVES' | 'REFLECT_STAT_DROPS' |
		'IGNORE_FOE_BOOSTS' | 'POISON_HEAL' | 'CLEAR_SCREENS' | 'RESET_ALL_BOOSTS' |
		'EXTRA_PP_COST' | 'DOWNLOAD_BOOST' | 'MAX_STAT_STAGE' | 'SET_SIDE_CONDITION' |
		'SYNCHRONIZE_STATUS' | 'LIQUID_OOZE_DAMAGE' | 'DAMAGE_MATCHING_FINAL_HP' |
		'STEAL_ITEM' | 'CHANGE_HOLDER_TYPE_TO_MOVE' | 'SPREAD_ABILITY_ON_CONTACT' |
		'SWAP_ABILITY_ON_CONTACT' | 'TRACE_FOE_ABILITY' | 'BLOCK_FOE_BERRIES' |
		'COPY_FOE_BOOSTS' | 'COPY_ALLY_BOOSTS' | 'BLOCK_EXPLOSIONS' |
		'PARENTAL_BOND_SECOND_HIT' | 'SUPREME_OVERLORD_BOOST' | 'RIVALRY_BOOST' |
		'ALLY_DAMAGE_REDUCTION' | 'ALLY_POWER_BOOST' | 'PLUS_MINUS_BOOST' |
		'SLOW_START_DEBUFF' | 'TRUANT_TURN_SKIP' | 'COMATOSE_SLEEP' |
		'IGNORE_HELD_ITEM' | 'CORROSION_POISON' | 'FAST_WAKE_UP' |
		'DANCER_COPY_DANCE' | 'HARVEST_BERRY' | 'CUD_CHEW_BERRY' |
		'GLUTTONY_EARLY_BERRY' | 'RIPEN_DOUBLE_BERRY' | 'NEUTRALIZE_ABILITIES' |
		'COPY_ALLY_ABILITY' | 'SHARE_ITEM_WITH_ALLY' | 'PICKUP_USED_ITEM' |
		'MIMICRY_TERRAIN_TYPE' | 'PROTOSYNTHESIS_BOOST' | 'QUARK_DRIVE_BOOST' |
		'CONSECUTIVE_MOVE_BOOST' | 'IGNORE_WEATHER' | 'ACTIVATE_PARADOX_BOOST' |
		'PRIMAL_REVERSION' | 'SCOUT_FOE_ITEM' | 'SCOUT_FOE_STRONGEST_MOVE' |
		'SCOUT_FOE_SUPER_EFFECTIVE' | 'CLEAR_WEATHER_AND_TERRAIN' |
		'IMMUNE_TO_ALLY_MOVES' | 'IMMUNE_TO_TYPE' |
		'IMMUNE_TO_MOVE' | 'IMMUNE_AND_HEAL' | 'IMMUNE_TO_STATUS' |
		'IMMUNE_TO_VOLATILE' | 'IMMUNE_TO_CRIT' | 'IMMUNE_TO_RECOIL' |
		'IMMUNE_TO_HAZARDS' | 'IMMUNE_TO_INDIRECT_DAMAGE' | 'IMMUNE_TO_SECONDARY' |
		'IMMUNE_TO_TRAP' | 'ONLY_SUPER_EFFECTIVE_HITS' | 'PREVENT_STAT_DROP' |
		'HEAL_PERCENT' | 'HEAL_FLAT' | 'HEAL_PERCENT_OF_DAMAGE' | 'DAMAGE_PERCENT' |
		'APPLY_STATUS' | 'CURE_STATUS' | 'APPLY_VOLATILE' | 'CURE_VOLATILE' |
		'RESTORE_PP' | 'BOOST_BEST_STAT' | 'MODIFY_BOOSTS' | 'SET_WEATHER' | 'SET_TERRAIN';
	target?: 'SELF' | 'FOE' | 'ALLY';
	chance?: number;
	multiplier?: number;
	percent?: number;
	flatAmount?: number;
	stat?: 'atk' | 'def' | 'spa' | 'spd' | 'spe' | 'accuracy' | 'evasion';
	effectType?: string;
	effectStatus?: string;
	effectVolatile?: string;
	effectWeather?: string;
	effectTerrain?: string;
	effectSideCondition?: string;
	boosts?: Record<string, number>;
	consumeItem?: boolean;
	oncePerBattle?: boolean;
}

function matchesCondition(
	battle: any,
	holder: any,
	move: any,
	cond?: EffectConditionSpec,
	requireContact = false,
	defender?: any
): boolean {
	if (requireContact && !move?.flags?.contact) return false;
	if (!cond) return true;
	if (cond.contactOnly && !move?.flags?.contact) return false;
	if (cond.moveType && toID(move?.type) !== toID(cond.moveType)) return false;
	if (cond.moveCategory && move?.category !== cond.moveCategory) return false;
	if (cond.moveFlag && !move?.flags?.[cond.moveFlag]) return false;
	if (cond.holderSpecies) {
		const spId = toID(holder?.baseSpecies?.baseSpecies ?? holder?.species?.name ?? '');
		const formId = toID(holder?.species?.name ?? '');
		const expected = toID(cond.holderSpecies);
		if (spId !== expected && formId !== expected) return false;
	}
	if (cond.holderType) {
		if (!holder || typeof holder.hasType !== 'function' || !holder.hasType(cond.holderType)) return false;
	}
	if (cond.notHolderType) {
		if (holder && typeof holder.hasType === 'function' && holder.hasType(cond.notHolderType)) return false;
	}
	if (cond.canEvolve) {
		const evos = holder?.baseSpecies?.evos ?? holder?.species?.evos;
		if (!Array.isArray(evos) || evos.length === 0) return false;
	}
	if (typeof cond.maxBasePower === 'number') {
		if (!move || typeof move.basePower !== 'number' || move.basePower <= 0 || move.basePower > cond.maxBasePower) {
			return false;
		}
	}
	if (cond.foeType) {
		const foe = defender ?? holder?.side?.foe?.active?.[0];
		if (!foe || typeof foe.hasType !== 'function' || !foe.hasType(cond.foeType)) return false;
	}
	if (cond.groundedFoeOnly) {
		const foe = defender ?? holder?.side?.foe?.active?.[0];
		if (!foe || typeof foe.isGrounded !== 'function' || !foe.isGrounded()) return false;
	}
	if (cond.superEffective) {
		const effTarget = defender ?? holder;
		if (!move || !effTarget) return false;
		const hitMod = effTarget.getMoveHitData?.(move)?.typeMod;
		const isSuper = typeof hitMod === 'number' ?
			hitMod > 0 :
			battle.dex.getEffectiveness(move.type, effTarget) > 0;
		if (!isSuper) return false;
	}
	if (cond.notVeryEffective) {
		const effTarget = defender ?? holder;
		if (!move || !effTarget) return false;
		const hitMod = effTarget.getMoveHitData?.(move)?.typeMod;
		const isNve = typeof hitMod === 'number' ?
			hitMod < 0 :
			battle.dex.getEffectiveness(move.type, effTarget) < 0;
		if (!isNve) return false;
	}
	if (cond.hasRecoil && !move?.recoil && !move?.hasCrashDamage) return false;
	if (cond.hasSecondaries && !move?.secondaries?.length) return false;
	if (cond.movedLast) {
		const effTarget = defender ?? holder?.side?.foe?.active?.[0];
		if (effTarget && battle.queue.willMove(effTarget)) return false;
	}
	if (cond.targetJustSwitched) {
		const effTarget = defender ?? holder?.side?.foe?.active?.[0];
		if (!effTarget?.activeTurns || effTarget.activeTurns > 1 || battle.queue.willMove(effTarget)) {
			if (effTarget?.activeTurns !== 0) return false;
		}
	}
	if (cond.foePoisoned) {
		const foe = defender ?? holder?.side?.foe?.active?.[0];
		if (!foe || (foe.status !== 'psn' && foe.status !== 'tox')) return false;
	}
	if (cond.fullHpOnly && holder.hp < holder.maxhp) return false;
	if (typeof cond.belowHpPercent === 'number') {
		if (holder.hp * 100 > holder.maxhp * cond.belowHpPercent) return false;
	}
	if (cond.weather && !battle.field.isWeather(toID(cond.weather))) return false;
	if (cond.terrain && !battle.field.isTerrain(toID(cond.terrain))) return false;
	if (cond.pseudoWeather && !battle.field.getPseudoWeather(toID(cond.pseudoWeather))) return false;
	if (cond.status && holder.status !== toID(cond.status)) return false;
	if (cond.volatileStatus && !holder?.volatiles?.[toID(cond.volatileStatus)]) return false;
	if (cond.foeStatus) {
		const foe = defender ?? holder?.side?.foe?.active?.[0];
		if (!foe || foe.status !== toID(cond.foeStatus)) return false;
	}
	return true;
}

function passesChance(battle: any, chance?: number): boolean {
	if (chance === undefined || chance >= 100) return true;
	if (chance <= 0) return false;
	return battle.randomChance(chance, 100);
}

function executeSideEffect(
	battle: any,
	holder: any,
	opponent: any,
	effect: BattleEffectSpec,
	lastDamage = 0
) {
	if (effect.oncePerBattle && holder?.oncePerBattleTriggered) return;
	if (!passesChance(battle, effect.chance)) return;
	const ally = holder?.adjacentAllies?.()?.[0] ?? null;
	const recipient = effect.target === 'FOE' ? opponent : (effect.target === 'ALLY' ? ally : holder);
	let triggered = false;

	switch (effect.action) {
	case 'HEAL_PERCENT':
		if (recipient && typeof effect.percent === 'number' && recipient.hp < recipient.maxhp) {
			const amount = Math.max(1, Math.floor(recipient.maxhp * (effect.percent / 100)));
			battle.heal(amount, recipient, holder);
			triggered = true;
		}
		break;
	case 'HEAL_FLAT':
		if (recipient && typeof effect.flatAmount === 'number' && recipient.hp < recipient.maxhp) {
			battle.heal(effect.flatAmount, recipient, holder);
			triggered = true;
		}
		break;
	case 'HEAL_PERCENT_OF_DAMAGE':
		if (recipient && typeof effect.percent === 'number' && lastDamage > 0 && recipient.hp < recipient.maxhp) {
			const amount = Math.max(1, Math.floor(lastDamage * (effect.percent / 100)));
			battle.heal(amount, recipient, holder);
			triggered = true;
		}
		break;
	case 'DAMAGE_PERCENT':
		if (recipient && typeof effect.percent === 'number' && !recipient.fainted) {
			const amount = Math.max(1, Math.floor(recipient.maxhp * (effect.percent / 100)));
			battle.damage(amount, recipient, holder);
			triggered = true;
		}
		break;
	case 'APPLY_STATUS':
		if (recipient && effect.effectStatus) {
			recipient.trySetStatus(toID(effect.effectStatus), holder);
			triggered = true;
		}
		break;
	case 'CURE_STATUS':
		if (recipient?.status) {
			if (!effect.effectStatus || recipient.status === toID(effect.effectStatus)) {
				recipient.cureStatus();
				triggered = true;
			}
		}
		break;
	case 'APPLY_VOLATILE':
		if (recipient && !recipient.fainted && effect.effectVolatile) {
			if (recipient.addVolatile(toID(effect.effectVolatile), holder)) {
				triggered = true;
			}
		}
		break;
	case 'CURE_VOLATILE':
		if (recipient) {
			if (effect.effectVolatile) {
				if (recipient.removeVolatile(toID(effect.effectVolatile))) triggered = true;
			} else {
				const mental = ['attract', 'taunt', 'encore', 'torment', 'disable', 'healblock'];
				for (const v of mental) {
					if (recipient.removeVolatile(v)) triggered = true;
				}
			}
		}
		break;
	case 'RESTORE_PP':
		if (recipient && typeof effect.flatAmount === 'number') {
			const emptySlot = recipient.moveSlots?.find((s: any) => s.pp === 0);
			if (emptySlot) {
				emptySlot.pp = Math.min(emptySlot.maxpp, emptySlot.pp + effect.flatAmount);
				battle.add('-activate', recipient, 'item: ' + holder.getItem()?.name, emptySlot.move);
				triggered = true;
			}
		}
		break;
	case 'BOOST_BEST_STAT':
		if (recipient && typeof recipient.getBestStat === 'function') {
			const best = recipient.getBestStat(true, true);
			battle.boost({ [best]: effect.flatAmount ?? 1 }, recipient, holder);
			triggered = true;
		}
		break;
	case 'BOOST_RANDOM_STAT':
		if (recipient && typeof effect.flatAmount === 'number') {
			const stats: ('atk' | 'def' | 'spa' | 'spd' | 'spe')[] = ['atk', 'def', 'spa', 'spd', 'spe'];
			const candidates = stats.filter(s => (recipient.boosts?.[s] ?? 0) < 6);
			if (candidates.length) {
				const chosen = battle.sample(candidates);
				battle.boost({ [chosen]: effect.flatAmount }, recipient, holder);
				triggered = true;
			}
		}
		break;
	case 'RESTORE_LOWERED_STATS':
		if (recipient?.boosts) {
			let cleared = false;
			for (const k of Object.keys(recipient.boosts)) {
				if (recipient.boosts[k] < 0) {
					recipient.boosts[k] = 0;
					cleared = true;
				}
			}
			if (cleared) {
				battle.add('-clearnegativeboost', recipient, '[silent]');
				triggered = true;
			}
		}
		break;
	case 'FORCE_SWITCH':
		if (recipient && !recipient.fainted) {
			if (recipient === holder) {
				if (battle.canSwitch(holder.side)) {
					holder.switchFlag = true;
					triggered = true;
				}
			} else if (battle.canSwitch(recipient.side)) {
				recipient.forceSwitchFlag = true;
				triggered = true;
			}
		}
		break;
	case 'CONSUME_HELD_ITEM':
		if (typeof holder.useItem === 'function' && holder.useItem()) {
			triggered = true;
		}
		break;
	case 'CLEAR_SCREENS':
		for (const side of battle.sides) {
			for (const sc of ['reflect', 'lightscreen', 'auroraveil']) {
				side?.removeSideCondition?.(sc);
			}
		}
		triggered = true;
		break;
	case 'RESET_ALL_BOOSTS':
		battle.clearAllBoosts();
		triggered = true;
		break;
	case 'DOWNLOAD_BOOST':
		if (holder) {
			let totalDef = 0;
			let totalSpd = 0;
			for (const foe of holder.side?.foe?.active ?? []) {
				if (!foe || foe.fainted) continue;
				totalDef += foe.getStat('def', false, true);
				totalSpd += foe.getStat('spd', false, true);
			}
			battle.boost(totalDef >= totalSpd ? { spa: 1 } : { atk: 1 }, holder, holder);
			triggered = true;
		}
		break;
	case 'MAX_STAT_STAGE':
		if (recipient && effect.stat) {
			battle.boost({ [effect.stat]: 12 }, recipient, holder);
			triggered = true;
		}
		break;
	case 'SET_SIDE_CONDITION':
		if (recipient?.side && effect.effectSideCondition) {
			recipient.side.addSideCondition(toID(effect.effectSideCondition), holder);
			triggered = true;
		}
		break;
	case 'DAMAGE_MATCHING_FINAL_HP':
		if (opponent && !opponent.fainted && lastDamage > 0) {
			battle.damage(lastDamage, opponent, holder);
			triggered = true;
		}
		break;
	case 'STEAL_ITEM':
		if (holder && opponent && !holder.item && opponent.item) {
			const taken = opponent.takeItem(holder);
			if (taken && holder.setItem(taken)) {
				triggered = true;
			}
		}
		break;
	case 'SPREAD_ABILITY_ON_CONTACT':
		if (holder && opponent && opponent.ability !== holder.ability) {
			const oldAb = opponent.setAbility(holder.ability, holder);
			if (oldAb) triggered = true;
		}
		break;
	case 'SWAP_ABILITY_ON_CONTACT':
		if (holder && opponent) {
			const foeAb = opponent.getAbility();
			const myAb = holder.getAbility();
			if (!foeAb?.flags?.failskillswap && !myAb?.flags?.failskillswap) {
				opponent.setAbility(myAb, holder);
				holder.setAbility(foeAb, opponent);
				triggered = true;
			}
		}
		break;
	case 'TRACE_FOE_ABILITY':
		if (holder && opponent) {
			const foeAb = opponent.getAbility();
			if (foeAb && !foeAb.flags?.notrace) {
				holder.setAbility(foeAb, opponent);
				triggered = true;
			}
		}
		break;
	case 'COPY_ALLY_BOOSTS':
		if (holder && ally?.boosts) {
			holder.boosts = { ...ally.boosts };
			battle.add('-copyboost', holder, ally, '[from] ability: ' + holder.getAbility()?.name);
			triggered = true;
		}
		break;
	case 'COPY_ALLY_ABILITY':
		if (holder && ally) {
			const allyAb = ally.getAbility();
			if (allyAb && !allyAb.flags?.noreceiver) {
				holder.setAbility(allyAb, ally);
				triggered = true;
			}
		}
		break;
	case 'CLEAR_WEATHER_AND_TERRAIN':
		battle.field.clearWeather();
		battle.field.clearTerrain();
		triggered = true;
		break;
	case 'SCOUT_FOE_ITEM':
		for (const foe of holder?.foes?.() ?? []) {
			if (foe.item) {
				battle.add('-item', foe, foe.getItem().name, '[from] ability: ' + holder.getAbility()?.name, '[of] ' + holder);
				triggered = true;
			}
		}
		break;
	case 'SCOUT_FOE_STRONGEST_MOVE': {
		let bestPower = 0;
		let bestMove: any = null;
		let bestFoe: any = null;
		for (const foe of holder?.foes?.() ?? []) {
			for (const slot of foe.moveSlots ?? []) {
				const m = battle.dex.moves.get(slot.id);
				const bp = m.ohko ? 150 : (m.basePower || 0);
				if (bp > bestPower) {
					bestPower = bp;
					bestMove = m;
					bestFoe = foe;
				}
			}
		}
		if (bestMove && bestFoe) {
			battle.add('-activate', holder, 'ability: ' + holder.getAbility()?.name, bestMove.name, '[of] ' + bestFoe);
			triggered = true;
		}
		break;
	}
	case 'SCOUT_FOE_SUPER_EFFECTIVE':
		for (const foe of holder?.foes?.() ?? []) {
			for (const slot of foe.moveSlots ?? []) {
				const m = battle.dex.moves.get(slot.id);
				if (m.category !== 'Status' && (m.ohko || battle.dex.getEffectiveness(m.type, holder) > 0)) {
					battle.add('-activate', holder, 'ability: ' + holder.getAbility()?.name);
					triggered = true;
					break;
				}
			}
			if (triggered) break;
		}
		break;
	case 'ACTIVATE_PARADOX_BOOST':
		if (holder && (holder.hasAbility('protosynthesis') || holder.hasAbility('quarkdrive'))) {
			const best = holder.getBestStat(false, true);
			battle.boost({ [best]: 1 }, holder);
			triggered = true;
		}
		break;
	case 'PRIMAL_REVERSION':
		if (holder && typeof battle.primal === 'function') {
			battle.primal(holder);
			triggered = true;
		}
		break;
	case 'MODIFY_BOOSTS':
		if (recipient && effect.boosts) {
			battle.boost(effect.boosts, recipient, holder);
			triggered = true;
		}
		break;
	case 'SET_WEATHER':
		if (effect.effectWeather) {
			battle.field.setWeather(toID(effect.effectWeather), holder);
			triggered = true;
		}
		break;
	case 'SET_TERRAIN':
		if (effect.effectTerrain) {
			battle.field.setTerrain(toID(effect.effectTerrain), holder);
			triggered = true;
		}
		break;
	default:
		break;
	}

	if (triggered) {
		if (effect.oncePerBattle && holder) holder.oncePerBattleTriggered = true;
		if (effect.consumeItem && typeof holder.useItem === 'function') holder.useItem();
	}
}

export function compileBattleEffects(effects: BattleEffectSpec[]): Record<string, any> {
	if (!effects.length) return {};

	const hooks: Record<string, any> = {};

	const switchIn = effects.filter(e => e.trigger === 'ON_SWITCH_IN');
	if (switchIn.length) {
		hooks.onStart = function (this: any, pokemon: any) {
			const foe = pokemon.side?.foe?.active?.[0] ?? null;
			for (const effect of switchIn) {
				if (matchesCondition(this, pokemon, null, effect.condition, false, foe)) {
					executeSideEffect(this, pokemon, foe, effect);
				}
			}
		};
	}

	const switchOut = effects.filter(e => e.trigger === 'ON_SWITCH_OUT');
	if (switchOut.length) {
		hooks.onSwitchOut = function (this: any, pokemon: any) {
			const foe = pokemon.side?.foe?.active?.[0] ?? null;
			for (const effect of switchOut) {
				if (matchesCondition(this, pokemon, null, effect.condition, false, foe)) {
					executeSideEffect(this, pokemon, foe, effect);
				}
			}
		};
	}

	const onKo = effects.filter(e => e.trigger === 'ON_KO');
	if (onKo.length) {
		hooks.onSourceAfterFaint = function (this: any, _length: number, target: any, source: any, effect: any) {
			if (effect?.effectType !== 'Move') return;
			for (const rule of onKo) {
				if (matchesCondition(this, source, effect, rule.condition, false, target)) {
					executeSideEffect(this, source, target, rule);
				}
			}
		};
	}

	const onBerryEat = effects.filter(e => e.trigger === 'ON_BERRY_EAT');
	if (onBerryEat.length) {
		hooks.onEatItem = function (this: any, _item: any, pokemon: any) {
			const foe = pokemon.side?.foe?.active?.[0] ?? null;
			for (const rule of onBerryEat) {
				if (matchesCondition(this, pokemon, null, rule.condition, false, foe)) {
					executeSideEffect(this, pokemon, foe, rule);
				}
			}
		};
	}

	const onAllyFaint = effects.filter(e => e.trigger === 'ON_ALLY_FAINT');
	if (onAllyFaint.length) {
		hooks.onAllyFaint = function (this: any, target: any) {
			const holder = this.effectState?.target;
			if (!holder?.hp) return;
			for (const rule of onAllyFaint) {
				if (rule.action === 'COPY_ALLY_ABILITY') {
					const allyAb = target.getAbility();
					if (allyAb && !allyAb.flags?.noreceiver) {
						holder.setAbility(allyAb, target);
					}
				} else {
					executeSideEffect(this, holder, target, rule);
				}
			}
		};
	}

	const onStatDrop = effects.filter(e => e.trigger === 'ON_STAT_DROP');
	if (onStatDrop.length) {
		hooks.onAfterEachBoost = function (this: any, boost: Record<string, number>, target: any, source: any) {
			if (!source || target.isAlly(source)) return;
			let lowered = false;
			for (const v of Object.values(boost)) {
				if (v < 0) {
					lowered = true;
					break;
				}
			}
			if (!lowered) return;
			for (const effect of onStatDrop) {
				if (matchesCondition(this, target, null, effect.condition, false, source)) {
					executeSideEffect(this, target, source, effect);
				}
			}
		};
	}

	const turnEnd = effects.filter(e => e.trigger === 'ON_TURN_END');
	if (turnEnd.length) {
		hooks.onResidualOrder = 5;
		hooks.onResidualSubOrder = 4;
		hooks.onResidual = function (this: any, pokemon: any) {
			const foe = pokemon.side?.foe?.active?.[0] ?? null;
			for (const effect of turnEnd) {
				if (matchesCondition(this, pokemon, null, effect.condition, false, foe)) {
					executeSideEffect(this, pokemon, foe, effect);
				}
			}
		};
	}

	const hpDrop = effects.filter(e => e.trigger === 'ON_HP_DROP' || e.trigger === 'ON_ZERO_PP');
	if (hpDrop.length) {
		hooks.onUpdate = function (this: any, pokemon: any) {
			if (!pokemon?.hp) return;
			const foe = pokemon.side?.foe?.active?.[0] ?? null;
			for (const effect of hpDrop) {
				if (effect.trigger === 'ON_ZERO_PP') {
					const hasZero = pokemon.moveSlots?.some((s: any) => s.pp === 0);
					if (!hasZero) continue;
				}
				if (matchesCondition(this, pokemon, null, effect.condition, false, foe)) {
					executeSideEffect(this, pokemon, foe, effect);
				}
			}
		};
	}

	const onFlinch = effects.filter(e => e.trigger === 'ON_FLINCH');
	if (onFlinch.length) {
		hooks.onFlinch = function (this: any, pokemon: any) {
			const foe = pokemon.side?.foe?.active?.[0] ?? null;
			for (const effect of onFlinch) {
				if (matchesCondition(this, pokemon, null, effect.condition, false, foe)) {
					executeSideEffect(this, pokemon, foe, effect);
				}
			}
		};
	}

	const afterAttack = effects.filter(e => e.trigger === 'ON_AFTER_ATTACK');
	if (afterAttack.length) {
		hooks.onAfterMoveSecondarySelf = function (this: any, source: any, target: any, move: any) {
			if (!source || !move || move.category === 'Status') return;
			const lastDamage = source.lastDamage ?? move.totalDamage ?? 0;
			for (const effect of afterAttack) {
				if (matchesCondition(this, source, move, effect.condition, false, target)) {
					executeSideEffect(this, source, target, effect, lastDamage);
				}
			}
		};
	}

	const trapFoe = effects.filter(e => e.action === 'TRAP_FOE');
	if (trapFoe.length) {
		hooks.onFoeTrapPokemon = function (this: any, pokemon: any) {
			const source = this.effectState?.target;
			if (!source || !pokemon.isAdjacent(source)) return;
			for (const effect of trapFoe) {
				if (matchesCondition(this, source, null, effect.condition, false, pokemon)) {
					pokemon.tryTrap(true);
					return;
				}
			}
		};
		hooks.onFoeMaybeTrapPokemon = function (this: any, pokemon: any, source: any) {
			const trapper = source ?? this.effectState?.target;
			if (!trapper || !pokemon.isAdjacent(trapper)) return;
			for (const effect of trapFoe) {
				if (matchesCondition(this, trapper, null, effect.condition, false, pokemon)) {
					pokemon.maybeTrapped = true;
					return;
				}
			}
		};
	}

	if (effects.some(e => e.action === 'IMMUNE_TO_TRAP')) {
		hooks.onTrapPokemonPriority = -10;
		hooks.onTrapPokemon = function (this: any, pokemon: any) {
			pokemon.trapped = pokemon.maybeTrapped = false;
		};
	}

	if (effects.some(e => e.action === 'DISABLE_STATUS_MOVES')) {
		hooks.onDisableMove = function (this: any, pokemon: any) {
			for (const moveSlot of pokemon.moveSlots) {
				if (this.dex.moves.get(moveSlot.id).category === 'Status') {
					pokemon.disableMove(moveSlot.id);
				}
			}
		};
	}

	if (effects.some(e => e.action === 'CHOICE_LOCK')) {
		hooks.onDisableMove = function (this: any, pokemon: any) {
			if (!pokemon.abilityState?.choiceLock) return;
			for (const moveSlot of pokemon.moveSlots) {
				if (moveSlot.id !== pokemon.abilityState.choiceLock) {
					pokemon.disableMove(moveSlot.id, false, this.effectState.sourceEffect);
				}
			}
		};
		hooks.onBeforeMove = function (this: any, pokemon: any, _target: any, move: any) {
			if (move.isZOrMaxPowered || move.id === 'struggle') return;
			if (pokemon.abilityState && !pokemon.abilityState.choiceLock) {
				pokemon.abilityState.choiceLock = move.id;
			}
		};
	}

	if (effects.some(e => e.action === 'NEVER_MISS')) {
		hooks.onAnyInvulnerabilityPriority = 1;
		hooks.onAnyInvulnerability = function () {
			return 0;
		};
		hooks.onAnyAccuracy = function () {
			return true;
		};
	}

	const critDmgMods = effects.filter(e => e.action === 'MULTIPLY_CRIT_DAMAGE');
	if (critDmgMods.length) {
		const mult = critDmgMods[0].multiplier ?? 1.5;
		hooks.onModifyDamage = function (this: any, damage: number, _source: any, target: any, move: any) {
			if (target.getMoveHitData(move).crit) {
				return this.chainModify(mult);
			}
			return damage;
		};
	}

	const forceCrits = effects.filter(e => e.action === 'FORCE_CRIT');
	if (forceCrits.length) {
		hooks.onModifyCritRatio = function (this: any, critRatio: number, source: any, target: any, move: any) {
			for (const effect of forceCrits) {
				if (matchesCondition(this, source, move, effect.condition, false, target)) {
					return 5;
				}
			}
			return critRatio;
		};
	}

	const weightMods = effects.filter(e => e.action === 'MULTIPLY_WEIGHT' && typeof e.multiplier === 'number');
	if (weightMods.length) {
		hooks.onModifyWeight = function (this: any, weighthg: number) {
			let res = weighthg;
			for (const e of weightMods) {
				if (typeof e.multiplier === 'number') res = Math.max(1, Math.trunc(res * e.multiplier));
			}
			return res;
		};
	}

	const drainMods = effects.filter(e => e.action === 'MULTIPLY_DRAIN_HEAL' && typeof e.multiplier === 'number');
	if (drainMods.length) {
		hooks.onTryHealPriority = 1;
		hooks.onTryHeal = function (this: any, damage: number, _target: any, _source: any, effect: any) {
			const heals = ['drain', 'leechseed', 'ingrain', 'aquaring', 'strengthsap'];
			if (heals.includes(effect?.id)) {
				let res = damage;
				for (const e of drainMods) {
					if (typeof e.multiplier === 'number') res = this.chainModify(e.multiplier);
				}
				return res;
			}
		};
	}

	const skipCharge = effects.filter(e => e.action === 'SKIP_CHARGE_TURN');
	if (skipCharge.length) {
		hooks.onChargeMove = function (this: any, pokemon: any, _target: any, move: any) {
			for (const e of skipCharge) {
				if (matchesCondition(this, pokemon, move, e.condition)) {
					if (e.consumeItem && typeof pokemon.useItem === 'function' && !pokemon.useItem()) continue;
					return false;
				}
			}
		};
	}

	const bracketMods = effects.filter(
		e => e.action === 'GO_FIRST_IN_BRACKET' || e.action === 'GO_LAST_IN_BRACKET'
	);
	if (bracketMods.length) {
		hooks.onFractionalPriority = function (this: any, priority: number, pokemon: any, _target: any, move: any) {
			for (const e of bracketMods) {
				if (!matchesCondition(this, pokemon, move, e.condition)) continue;
				if (!passesChance(this, e.chance)) continue;
				if (e.consumeItem && typeof pokemon.useItem === 'function' && !pokemon.useItem()) continue;
				return e.action === 'GO_FIRST_IN_BRACKET' ? 0.1 : -0.1;
			}
			return priority;
		};
	}

	if (effects.some(e => e.action === 'GROUND_HOLDER')) {
		hooks.onEffectiveness = function (this: any, typeMod: number, target: any, type: string, move: any) {
			if (!target || move.type !== 'Ground') return;
			if (target.hasType('Flying') && type === 'Flying') return 0;
		};
	}

	if (effects.some(e => e.action === 'NEGATE_TYPE_IMMUNITY')) {
		hooks.onNegateImmunity = false;
	}

	if (effects.some(e => e.action === 'PREVENT_ABILITY_CHANGE')) {
		hooks.onSetAbility = function () {
			return false;
		};
	}

	if (effects.some(e => e.action === 'PREVENT_ITEM_REMOVAL')) {
		hooks.onTakeItem = function (this: any, _item: any, pokemon: any, source: any) {
			if (!this.activeMove) return;
			if ((source && source !== pokemon) || this.activeMove.id === 'knockoff') {
				this.add('-activate', pokemon, 'ability: Sticky Hold');
				return false;
			}
		};
	}

	if (effects.some(e => e.action === 'PREVENT_FORCED_SWITCH')) {
		hooks.onDragOutPriority = 1;
		hooks.onDragOut = function (this: any, pokemon: any) {
			this.add('-activate', pokemon, this.effect?.fullname || 'ability');
			return null;
		};
	}

	if (effects.some(e => e.action === 'BLOCK_FOE_BERRIES')) {
		hooks.onFoeTryEatItem = false;
	}

	if (effects.some(e => e.action === 'IGNORE_FOE_BOOSTS')) {
		hooks.onAnyModifyBoost = function (this: any, boosts: Record<string, number>, pokemon: any) {
			const unawareUser = this.effectState?.target;
			if (unawareUser === pokemon) return;
			if (unawareUser === this.activePokemon && pokemon === this.activeTarget) {
				boosts['def'] = 0;
				boosts['spd'] = 0;
				boosts['evasion'] = 0;
			}
			if (pokemon === this.activePokemon && unawareUser === this.activeTarget) {
				boosts['atk'] = 0;
				boosts['def'] = 0;
				boosts['spa'] = 0;
				boosts['accuracy'] = 0;
			}
		};
	}

	if (effects.some(e => e.action === 'REFLECT_STATUS_MOVES')) {
		hooks.onTryHitPriority = 1;
		hooks.onTryHit = function (this: any, target: any, source: any, move: any) {
			if (target === source || move.hasBounced || !move.flags?.reflectable) return;
			const newMove = this.dex.getActiveMove(move.id);
			newMove.hasBounced = true;
			this.actions.useMove(newMove, target, { target: source });
			return null;
		};
	}

	if (effects.some(e => e.action === 'LIQUID_OOZE_DAMAGE')) {
		hooks.onSourceTryHeal = function (this: any, damage: number, target: any, source: any, effect: any) {
			const canOoze = ['drain', 'leechseed', 'strengthsap'];
			if (canOoze.includes(effect?.id)) {
				this.damage(damage);
				return 0;
			}
		};
	}

	if (effects.some(e => e.action === 'BLOCK_EXPLOSIONS')) {
		hooks.onAnyTryMove = function (this: any, target: any, source: any, effect: any) {
			if (['explosion', 'mindblown', 'mistyexplosion', 'selfdestruct'].includes(effect?.id)) {
				this.attrLastMove('[still]');
				return false;
			}
		};
	}

	const allyDmgRed = effects.find(e => e.action === 'ALLY_DAMAGE_REDUCTION');
	if (allyDmgRed) {
		const mult = allyDmgRed.multiplier ?? 0.75;
		hooks.onAnyModifyDamage = function (this: any, damage: number, _source: any, target: any) {
			if (target !== this.effectState?.target && target.isAlly(this.effectState?.target)) {
				return this.chainModify(mult);
			}
			return damage;
		};
	}

	const allyPowBoost = effects.find(e => e.action === 'ALLY_POWER_BOOST');
	if (allyPowBoost) {
		const mult = allyPowBoost.multiplier ?? 1.3;
		hooks.onAllyBasePower = function (this: any, basePower: number, attacker: any, _defender: any, move: any) {
			if (attacker !== this.effectState?.target &&
				matchesCondition(this, attacker, move, allyPowBoost.condition)) {
				return this.chainModify(mult);
			}
			return basePower;
		};
	}

	const plusMinus = effects.find(e => e.action === 'PLUS_MINUS_BOOST');
	if (plusMinus) {
		const mult = plusMinus.multiplier ?? 1.5;
		hooks.onModifySpA = function (this: any, spa: number, pokemon: any) {
			for (const allyActive of pokemon.allies()) {
				if (allyActive.hasAbility(['minus', 'plus'])) {
					return this.chainModify(mult);
				}
			}
			return spa;
		};
	}

	if (effects.some(e => e.action === 'PARENTAL_BOND_SECOND_HIT')) {
		hooks.onPrepareHit = function (this: any, source: any, target: any, move: any) {
			if (move.category === 'Status' || move.multihit || move.flags?.noparentalbond ||
				move.flags?.charge || move.isZ || move.isMax) return;
			move.multihit = 2;
			move.multihitType = 'parentalbond';
		};
	}

	if (effects.some(e => e.action === 'SUPREME_OVERLORD_BOOST')) {
		hooks.onBasePower = function (this: any, basePower: number, attacker: any) {
			const fallen = Math.min(5, attacker.side.pokemon.filter((p: any) => p.fainted).length);
			return fallen > 0 ? this.chainModify(1 + 0.1 * fallen) : basePower;
		};
	}

	if (effects.some(e => e.action === 'RIVALRY_BOOST')) {
		hooks.onBasePower = function (this: any, basePower: number, attacker: any, defender: any) {
			if (attacker.gender && defender.gender) {
				return this.chainModify(attacker.gender === defender.gender ? 1.25 : 0.75);
			}
			return basePower;
		};
	}

	if (effects.some(e => e.action === 'SLOW_START_DEBUFF')) {
		hooks.onModifyAtk = function (this: any, atk: number, pokemon: any) {
			return pokemon.activeTurns <= 5 ? this.chainModify(0.5) : atk;
		};
		hooks.onModifySpe = function (this: any, spe: number, pokemon: any) {
			return pokemon.activeTurns <= 5 ? this.chainModify(0.5) : spe;
		};
	}

	if (effects.some(e => e.action === 'TRUANT_TURN_SKIP')) {
		hooks.onBeforeMove = function (this: any, pokemon: any) {
			if (pokemon.removeVolatile('truant')) {
				this.add('cant', pokemon, 'ability: Truant');
				return false;
			}
			pokemon.addVolatile('truant');
		};
	}

	if (effects.some(e => e.action === 'COMATOSE_SLEEP')) {
		hooks.onSetStatus = function () {
			return false;
		};
	}

	if (effects.some(e => e.action === 'IGNORE_HELD_ITEM')) {
		// Showdown checks pokemon.ignoringItem() via ability id === 'klutz' or item ignoreKlutz.
		hooks.onStart = function (this: any, pokemon: any) {
			this.singleEvent('End', pokemon.getItem(), pokemon.itemState, pokemon);
		};
	}

	if (effects.some(e => e.action === 'IMMUNE_TO_ALLY_MOVES')) {
		hooks.onTryHit = function (this: any, target: any, source: any, move: any) {
			if (target !== source && target.isAlly(source) && move.category !== 'Status') {
				return null;
			}
		};
	}

	if (effects.some(e => e.action === 'HARVEST_BERRY')) {
		hooks.onResidual = function (this: any, pokemon: any) {
			if (this.field.isWeather(['sunnyday', 'desolateland']) || this.randomChance(1, 2)) {
				if (pokemon.hp && !pokemon.item && this.dex.items.get(pokemon.lastItem).isBerry) {
					pokemon.setItem(pokemon.lastItem);
					pokemon.lastItem = '';
				}
			}
		};
	}

	if (effects.some(e => e.action === 'GLUTTONY_EARLY_BERRY')) {
		hooks.onStart = function (this: any, pokemon: any) {
			pokemon.abilityState.gluttony = true;
		};
		hooks.onDamage = function (this: any, _damage: number, target: any) {
			target.abilityState.gluttony = true;
		};
	}

	if (effects.some(e => e.action === 'RIPEN_DOUBLE_BERRY')) {
		hooks.onTryHeal = function (this: any, damage: number, _target: any, _source: any, effect: any) {
			if (effect?.isBerry) return this.chainModify(2);
		};
		hooks.onChangeBoost = function (this: any, boost: Record<string, number>, _target: any, _source: any, effect: any) {
			if (effect?.isBerry) {
				for (const k of Object.keys(boost)) boost[k] *= 2;
			}
		};
	}

	if (effects.some(e => e.action === 'SHARE_ITEM_WITH_ALLY')) {
		hooks.onAllyAfterUseItem = function (this: any, _item: any, pokemon: any) {
			const source = this.effectState?.target;
			if (!source || source === pokemon || !source.item) return;
			const myItem = source.takeItem();
			if (myItem && !pokemon.setItem(myItem)) source.item = myItem.id;
		};
	}

	if (effects.some(e => e.action === 'PICKUP_USED_ITEM')) {
		hooks.onResidual = function (this: any, pokemon: any) {
			if (pokemon.item) return;
			const targets = this.getAllActive().filter((t: any) => t.lastItem && t.usedItemThisTurn);
			if (!targets.length) return;
			const picked = this.sample(targets);
			const item = picked.lastItem;
			picked.lastItem = '';
			pokemon.setItem(item);
		};
	}

	if (effects.some(e => e.action === 'MIMICRY_TERRAIN_TYPE')) {
		const applyMimicry = function (this: any, pokemon: any) {
			const map: Record<string, string> = {
				electricterrain: 'Electric',
				grassyterrain: 'Grass',
				mistyterrain: 'Fairy',
				psychicterrain: 'Psychic',
			};
			const t = map[this.field.terrain];
			if (t) pokemon.setType(t);
		};
		hooks.onStart = applyMimicry;
		hooks.onTerrainChange = applyMimicry;
	}

	if (effects.some(e => e.action === 'PROTOSYNTHESIS_BOOST')) {
		hooks.onStart = function (this: any, pokemon: any) {
			if (this.field.isWeather('sunnyday') || pokemon.useItem()) {
				const best = pokemon.getBestStat(false, true);
				this.boost({ [best]: 1 }, pokemon);
			}
		};
	}

	if (effects.some(e => e.action === 'QUARK_DRIVE_BOOST')) {
		hooks.onStart = function (this: any, pokemon: any) {
			if (this.field.isTerrain('electricterrain') || pokemon.useItem()) {
				const best = pokemon.getBestStat(false, true);
				this.boost({ [best]: 1 }, pokemon);
			}
		};
	}

	if (effects.some(e => e.action === 'NEUTRALIZE_ABILITIES')) {
		hooks.onPreStart = function (this: any, pokemon: any) {
			pokemon.abilityState.ending = false;
			for (const target of this.getAllActive()) {
				if (target !== pokemon && !target.getAbility().flags?.cantsuppress) {
					this.singleEvent('End', target.getAbility(), target.abilityState, target, pokemon);
				}
			}
		};
	}

	const consecBoost = effects.find(e => e.action === 'CONSECUTIVE_MOVE_BOOST');
	if (consecBoost) {
		const step = consecBoost.multiplier ?? 0.2;
		hooks.onStart = function (this: any, pokemon: any) {
			pokemon.addVolatile('metronome');
		};
		hooks.onBasePower = function (this: any, basePower: number, source: any) {
			const num = source.volatiles?.metronome?.numConsecutive ?? 0;
			if (num > 0) return this.chainModify(Math.min(2, 1 + num * step));
			return basePower;
		};
	}

	if (effects.some(e => e.action === 'IGNORE_WEATHER')) {
		hooks.onStart = function (this: any, pokemon: any) {
			if (!pokemon.ignoringItem()) {
				pokemon.itemState.utilityUmbrella = true;
			}
		};
	}

	const ppCostMods = effects.filter(e => e.action === 'EXTRA_PP_COST' && typeof e.flatAmount === 'number');
	if (ppCostMods.length) {
		const extra = ppCostMods[0].flatAmount ?? 1;
		hooks.onDeductPP = function (this: any, target: any, source: any) {
			if (target.isAlly(source)) return;
			return extra;
		};
	}

	const critTaken = effects.filter(e => e.trigger === 'ON_CRIT_TAKEN');
	if (critTaken.length) {
		hooks.onHit = function (this: any, target: any, source: any, move: any) {
			if (!target.hp || !move || !target.getMoveHitData(move)?.crit) return;
			for (const e of critTaken) {
				if (matchesCondition(this, target, move, e.condition, false, source)) {
					executeSideEffect(this, target, source, e);
				}
			}
		};
	}

	const thresholdCross = effects.filter(e => e.trigger === 'ON_THRESHOLD_CROSS');
	if (thresholdCross.length) {
		hooks.onAfterMoveSecondary = function (this: any, target: any, source: any, move: any) {
			if (!source || source === target || !target.hp || !move || move.category === 'Status') return;
			const prevHp = target.hp + (target.hurtThisTurn || 0);
			for (const e of thresholdCross) {
				const pct = e.condition?.belowHpPercent ?? 50;
				const threshold = (target.maxhp * pct) / 100;
				if (prevHp > threshold && target.hp <= threshold) {
					executeSideEffect(this, target, source, e);
				}
			}
		};
	}

	const itemLost = effects.filter(e => e.trigger === 'ON_ITEM_LOST' && e.action === 'MULTIPLY_STAT');
	if (itemLost.length) {
		const mult = itemLost[0].multiplier ?? 2;
		hooks.onAfterUseItem = function (this: any, _item: any, pokemon: any) {
			if (pokemon === this.effectState?.target) pokemon.abilityState.lostItem = true;
		};
		hooks.onTakeItem = function (this: any, _item: any, pokemon: any) {
			pokemon.abilityState.lostItem = true;
		};
		hooks.onEnd = function (this: any, pokemon: any) {
			if (pokemon.abilityState) delete pokemon.abilityState.lostItem;
		};
		hooks.onModifySpe = function (this: any, spe: number, pokemon: any) {
			if (pokemon.abilityState?.lostItem && !pokemon.item) {
				return this.chainModify(mult);
			}
			return spe;
		};
	}

	const copyFoeBoosts = effects.filter(
		e => e.trigger === 'ON_FOE_BOOST' && e.action === 'COPY_FOE_BOOSTS'
	);
	if (copyFoeBoosts.length) {
		hooks.onFoeAfterBoost = function (this: any, boost: Record<string, number>, _target: any, source: any) {
			const holder = this.effectState?.target;
			if (!holder?.hp || source === holder) return;
			const positive: Record<string, number> = {};
			let hasPos = false;
			for (const [k, v] of Object.entries(boost)) {
				if (typeof v === 'number' && v > 0) {
					positive[k] = v;
					hasPos = true;
				}
			}
			if (!hasPos) return;
			for (const e of copyFoeBoosts) {
				if (e.consumeItem && typeof holder.useItem === 'function' && !holder.useItem()) continue;
				this.boost(positive, holder);
			}
		};
	}

	if (effects.some(e => e.action === 'SYNCHRONIZE_STATUS')) {
		hooks.onAfterSetStatus = function (this: any, status: any, target: any, source: any, effect: any) {
			if (!source || source === target || effect?.id === 'toxicspikes') return;
			if (status.id === 'slp' || status.id === 'frz') return;
			source.trySetStatus(status, target);
		};
		hooks.onAttract = function (this: any, target: any, source: any) {
			if (!target || target === source) return;
			target.addVolatile('attract', source);
		};
	}

	const holderTypeChanges = effects.filter(e => e.action === 'CHANGE_HOLDER_TYPE_TO_MOVE');
	if (holderTypeChanges.some(e => e.trigger === 'ON_ATTACK')) {
		hooks.onPrepareHit = function (this: any, source: any, _target: any, move: any) {
			if (source.abilityState?.proteanUsed) return;
			if (move.hasBounced || move.flags?.futuremove || move.callsMove) return;
			const type = move.type;
			if (type && type !== '???' && source.getTypes().join() !== type) {
				if (source.setType(type)) {
					source.abilityState.proteanUsed = true;
					this.add('-start', source, 'typechange', type, '[from] ability: ' + source.getAbility().name);
				}
			}
		};
	}
	if (holderTypeChanges.some(e => e.trigger === 'ON_DEFEND')) {
		hooks.onAfterMoveSecondary = function (this: any, target: any, _source: any, move: any) {
			if (!target.hp || !move || move.category === 'Status') return;
			const type = move.type;
			if (type && type !== '???' && !target.hasType(type) && target.setType(type)) {
				this.add('-start', target, 'typechange', type, '[from] ability: ' + target.getAbility().name);
			}
		};
	}

	if (effects.some(e => e.action === 'IMMUNE_TO_SECONDARY')) {
		hooks.onModifySecondaries = function (this: any, secondaries: any[]) {
			return secondaries.filter(effect => !!effect.self);
		};
	}

	const blockPriority = effects.filter(e => e.action === 'BLOCK_PRIORITY_MOVES');
	if (blockPriority.length) {
		hooks.onFoeTryMove = function (this: any, target: any, source: any, move: any) {
			const holder = this.effectState?.target;
			if (!holder || move.priority <= 0.1) return;
			if (move.target === 'self' || move.target === 'allySide' || move.target === 'allies') return;
			for (const effect of blockPriority) {
				if (matchesCondition(this, holder, move, effect.condition, false, target)) {
					this.attrLastMove('[still]');
					this.add('cant', holder, this.effect, move, `[of] ${source}`);
					return false;
				}
			}
		};
	}

	const typeConversions = effects.filter(e => e.action === 'CHANGE_MOVE_TYPE' && e.effectType);
	if (typeConversions.length) {
		hooks.onModifyType = function (this: any, move: any, pokemon: any, target: any) {
			for (const effect of typeConversions) {
				if (effect.effectType && matchesCondition(this, pokemon, move, effect.condition, false, target)) {
					move.type = effect.effectType;
					if (typeof effect.multiplier === 'number') {
						move.typeChangerBoosted = effect.multiplier;
					}
					return;
				}
			}
		};
	}

	const powerBoosts = effects.filter(
		e => (e.trigger === 'ON_ATTACK' || e.trigger === 'PASSIVE') &&
			(e.action === 'MULTIPLY_POWER' || e.action === 'STRIP_SECONDARIES_AND_BOOST')
	);
	if (powerBoosts.length || typeConversions.some(e => typeof e.multiplier === 'number')) {
		hooks.onBasePower = function (this: any, basePower: number, source: any, target: any, move: any) {
			let result = basePower;
			if (typeof move?.typeChangerBoosted === 'number') {
				result = this.chainModify(move.typeChangerBoosted);
			}
			for (const effect of powerBoosts) {
				if (typeof effect.multiplier === 'number' &&
					matchesCondition(this, source, move, effect.condition, false, target) &&
					passesChance(this, effect.chance)) {
					result = this.chainModify(effect.multiplier);
					if (effect.consumeItem && typeof source.useItem === 'function') source.useItem();
				}
			}
			return result;
		};
	}

	const defendPowerMods = effects.filter(
		e => e.trigger === 'ON_DEFEND' && e.action === 'MULTIPLY_POWER'
	);
	if (defendPowerMods.length) {
		hooks.onSourceModifyDamage = function (this: any, damage: number, _source: any, target: any, move: any) {
			let result = damage;
			for (const effect of defendPowerMods) {
				if (typeof effect.multiplier === 'number' &&
					matchesCondition(this, target, move, effect.condition, false, target) &&
					passesChance(this, effect.chance)) {
					result = this.chainModify(effect.multiplier);
					if (effect.consumeItem && typeof target.useItem === 'function') target.useItem();
				}
			}
			return result;
		};
	}

	const stabMods = effects.filter(e => e.action === 'MULTIPLY_STAB' && typeof e.multiplier === 'number');
	if (stabMods.length) {
		hooks.onModifySTAB = function (this: any, stab: number, source: any, target: any, move: any) {
			let result = stab;
			for (const effect of stabMods) {
				if (typeof effect.multiplier === 'number' &&
					matchesCondition(this, source, move, effect.condition, false, target)) {
					result = effect.multiplier;
				}
			}
			return result;
		};
	}

	const secondaryMods = effects.filter(
		e => e.action === 'MULTIPLY_SECONDARY_CHANCE' && typeof e.multiplier === 'number'
	);
	const moveMutators = effects.filter(
		e => e.action === 'IGNORE_ABILITY_ON_ATTACK' ||
			e.action === 'IGNORE_SCREENS_ON_ATTACK' ||
			e.action === 'REMOVE_CONTACT_ON_ATTACK' ||
			e.action === 'IGNORE_GHOST_IMMUNITY' ||
			e.action === 'BYPASS_PROTECT_ON_CONTACT' ||
			e.action === 'MAX_MULTI_HITS' ||
			e.action === 'STRIP_SECONDARIES_AND_BOOST'
	);
	if (secondaryMods.length || moveMutators.length) {
		hooks.onModifyMove = function (this: any, move: any, source: any, target: any) {
			for (const effect of moveMutators) {
				if (!matchesCondition(this, source, move, effect.condition, false, target)) continue;
				if (effect.action === 'IGNORE_ABILITY_ON_ATTACK') move.ignoreAbility = true;
				if (effect.action === 'IGNORE_SCREENS_ON_ATTACK') move.infiltrates = true;
				if (effect.action === 'REMOVE_CONTACT_ON_ATTACK' && move.flags) delete move.flags.contact;
				if (effect.action === 'IGNORE_GHOST_IMMUNITY') {
					move.ignoreImmunity = move.ignoreImmunity || {};
					if (move.ignoreImmunity !== true) {
						move.ignoreImmunity['Fighting'] = true;
						move.ignoreImmunity['Normal'] = true;
					}
				}
				if (effect.action === 'BYPASS_PROTECT_ON_CONTACT' && move.flags?.contact) {
					delete move.flags.protect;
				}
				if (effect.action === 'MAX_MULTI_HITS' && Array.isArray(move.multihit) && move.multihit.length === 2) {
					move.multihit = move.multihit[1];
				}
				if (effect.action === 'STRIP_SECONDARIES_AND_BOOST' && move.secondaries?.length) {
					delete move.secondaries;
					delete move.self;
				}
			}
			if (!move.secondaries) return;
			for (const effect of secondaryMods) {
				if (typeof effect.multiplier === 'number' &&
					matchesCondition(this, source, move, effect.condition, false, target)) {
					for (const secondary of move.secondaries) {
						if (secondary.chance) secondary.chance *= effect.multiplier;
					}
				}
			}
		};
	}

	const boostChanges = effects.filter(
		e => e.action === 'INVERT_BOOSTS' || (e.action === 'MULTIPLY_BOOSTS' && typeof e.multiplier === 'number')
	);
	if (boostChanges.length) {
		hooks.onChangeBoost = function (this: any, boosts: Record<string, number>, target: any) {
			for (const effect of boostChanges) {
				if (!matchesCondition(this, target, null, effect.condition)) continue;
				for (const stat of Object.keys(boosts)) {
					if (effect.action === 'INVERT_BOOSTS') {
						boosts[stat] *= -1;
					} else if (typeof effect.multiplier === 'number') {
						boosts[stat] = Math.trunc(boosts[stat] * effect.multiplier);
					}
				}
			}
		};
	}

	const preventDrop = effects.filter(
		e => e.action === 'PREVENT_STAT_DROP' || e.action === 'REFLECT_STAT_DROPS'
	);
	if (preventDrop.length) {
		hooks.onTryBoost = function (this: any, boost: Record<string, number>, target: any, source: any) {
			if (source && target === source) return;
			for (const effect of preventDrop) {
				if (!matchesCondition(this, target, null, effect.condition, false, source)) continue;
				for (const stat of Object.keys(boost)) {
					if (boost[stat] < 0 && (!effect.stat || effect.stat === stat)) {
						const amount = boost[stat];
						delete boost[stat];
						if (effect.action === 'REFLECT_STAT_DROPS' && source) {
							this.boost({ [stat]: amount }, source, target);
						}
					}
				}
			}
		};
	}

	if (effects.some(e => e.action === 'IMMUNE_TO_CRIT')) {
		hooks.onCriticalHit = false;
	}

	const priorityMods = effects.filter(
		e => e.action === 'MODIFY_PRIORITY' && typeof e.flatAmount === 'number'
	);
	if (priorityMods.length) {
		hooks.onModifyPriority = function (this: any, priority: number, pokemon: any, target: any, move: any) {
			let result = priority;
			for (const effect of priorityMods) {
				if (typeof effect.flatAmount === 'number' &&
					matchesCondition(this, pokemon, move, effect.condition, false, target)) {
					result += effect.flatAmount;
				}
			}
			return result;
		};
	}

	const attackAccMods = effects.filter(
		e => (e.trigger === 'ON_ATTACK' || e.trigger === 'PASSIVE') && e.action === 'MULTIPLY_ACCURACY'
	);
	if (attackAccMods.length) {
		hooks.onSourceModifyAccuracy = function (this: any, accuracy: number, source: any, target: any, move: any) {
			if (typeof accuracy !== 'number') return accuracy;
			let result = accuracy;
			for (const effect of attackAccMods) {
				if (typeof effect.multiplier === 'number' &&
					matchesCondition(this, source, move, effect.condition, false, target)) {
					result = this.chainModify(effect.multiplier);
				}
			}
			return result;
		};
	}

	const defendAccMods = effects.filter(
		e => e.trigger === 'ON_DEFEND' && e.action === 'MULTIPLY_ACCURACY'
	);
	if (defendAccMods.length) {
		hooks.onModifyAccuracy = function (this: any, accuracy: number, target: any, _source: any, move: any) {
			if (typeof accuracy !== 'number') return accuracy;
			let result = accuracy;
			for (const effect of defendAccMods) {
				if (typeof effect.multiplier === 'number' &&
					matchesCondition(this, target, move, effect.condition, false, target)) {
					result = this.chainModify(effect.multiplier);
				}
			}
			return result;
		};
	}

	const critMods = effects.filter(e => e.action === 'MODIFY_CRIT_RATIO' && typeof e.flatAmount === 'number');
	if (critMods.length) {
		hooks.onModifyCritRatio = function (this: any, critRatio: number, source: any, target: any, move: any) {
			let result = critRatio;
			for (const effect of critMods) {
				if (typeof effect.flatAmount === 'number' &&
					matchesCondition(this, source, move, effect.condition, false, target)) {
					result += effect.flatAmount;
				}
			}
			return result;
		};
	}

	const surviveKo = effects.filter(e => e.action === 'SURVIVE_KO');
	const immuneIndirect = effects.some(e => e.action === 'IMMUNE_TO_INDIRECT_DAMAGE');
	const immuneRecoil = effects.some(e => e.action === 'IMMUNE_TO_RECOIL');
	const immuneHazards = effects.some(e => e.action === 'IMMUNE_TO_HAZARDS');
	const poisonHeal = effects.find(e => e.action === 'POISON_HEAL');
	if (surviveKo.length || immuneIndirect || immuneRecoil || immuneHazards || poisonHeal) {
		hooks.onDamagePriority = 1;
		hooks.onDamage = function (this: any, damage: number, target: any, _source: any, effect: any) {
			if (poisonHeal && (effect?.id === 'psn' || effect?.id === 'tox')) {
				const pct = poisonHeal.percent ?? 12.5;
				this.heal(Math.max(1, Math.floor(target.baseMaxhp * (pct / 100))));
				return false;
			}
			if (immuneHazards && ['stealthrock', 'spikes', 'gmaxsteelsurge'].includes(effect?.id)) {
				return false;
			}
			if (immuneRecoil && effect?.id === 'recoil') {
				return false;
			}
			if (immuneIndirect && effect?.effectType !== 'Move') {
				return false;
			}
			if (effect?.effectType !== 'Move' || damage < target.hp) return;
			for (const rule of surviveKo) {
				if (matchesCondition(this, target, effect, rule.condition, false, target) &&
					passesChance(this, rule.chance)) {
					if (rule.consumeItem && typeof target.useItem === 'function') {
						if (!target.useItem()) continue;
					}
					return target.hp - 1;
				}
			}
		};
	}

	const selfStatMods = effects.filter(
		e => e.action === 'MULTIPLY_STAT' && e.stat && e.multiplier && e.target !== 'FOE'
	);
	const foeStatMods = effects.filter(
		e => e.action === 'MULTIPLY_STAT' && e.stat && e.multiplier && e.target === 'FOE'
	);
	const statHookNames: Record<string, [string, string]> = {
		atk: ['onModifyAtk', 'onAnyModifyAtk'],
		def: ['onModifyDef', 'onAnyModifyDef'],
		spa: ['onModifySpA', 'onAnyModifySpA'],
		spd: ['onModifySpD', 'onAnyModifySpD'],
		spe: ['onModifySpe', 'onAnyModifySpe'],
	};
	for (const [statKey, [selfHook, anyHook]] of Object.entries(statHookNames)) {
		const selfMatching = selfStatMods.filter(e => e.stat === statKey);
		if (selfMatching.length) {
			hooks[selfHook] = function (this: any, statValue: number, pokemon: any, _target: any, move: any) {
				let modified = statValue;
				for (const effect of selfMatching) {
					if (typeof effect.multiplier === 'number' &&
						matchesCondition(this, pokemon, move, effect.condition)) {
						modified = this.chainModify(effect.multiplier);
					}
				}
				return modified;
			};
		}
		const foeMatching = foeStatMods.filter(e => e.stat === statKey);
		if (foeMatching.length) {
			hooks[anyHook] = function (this: any, statValue: number, pokemon: any) {
				const holder = this.effectState?.target;
				if (!holder || pokemon === holder) return statValue;
				let modified = statValue;
				for (const effect of foeMatching) {
					if (typeof effect.multiplier === 'number' &&
						matchesCondition(this, holder, null, effect.condition, false, pokemon)) {
						modified = this.chainModify(effect.multiplier);
					}
				}
				return modified;
			};
		}
	}

	const moveImmunities = effects.filter(
		e => (e.trigger === 'ON_DEFEND' || e.trigger === 'PASSIVE') &&
			(e.action === 'IMMUNE_TO_TYPE' || e.action === 'IMMUNE_TO_MOVE' ||
				e.action === 'IMMUNE_AND_HEAL' || e.action === 'ONLY_SUPER_EFFECTIVE_HITS')
	);
	if (moveImmunities.length) {
		hooks.onTryHit = function (this: any, target: any, source: any, move: any) {
			if (target === source) return;
			for (const effect of moveImmunities) {
				if (effect.action === 'ONLY_SUPER_EFFECTIVE_HITS') {
					if (move.category !== 'Status' && move.id !== 'struggle' &&
						this.dex.getEffectiveness(move.type, target) <= 0) {
						return null;
					}
					continue;
				}
				if (matchesCondition(this, target, move, effect.condition, false, target)) {
					if (effect.action === 'IMMUNE_AND_HEAL' && typeof effect.percent === 'number') {
						const amount = Math.max(1, Math.floor(target.maxhp * (effect.percent / 100)));
						this.heal(amount, target);
					}
					if (effect.consumeItem && typeof target.useItem === 'function') target.useItem();
					return null;
				}
			}
		};
	}

	const onHitEffects = effects.filter(
		e => (e.trigger === 'ON_CONTACT' || e.trigger === 'ON_DEFEND' || e.trigger === 'ON_FAINT') &&
			e.action !== 'IMMUNE_TO_TYPE' && e.action !== 'IMMUNE_TO_MOVE' &&
			e.action !== 'IMMUNE_AND_HEAL' && e.action !== 'ONLY_SUPER_EFFECTIVE_HITS' &&
			e.action !== 'MULTIPLY_POWER' && e.action !== 'MULTIPLY_STAT' &&
			e.action !== 'MULTIPLY_ACCURACY' && e.action !== 'SURVIVE_KO' &&
			e.action !== 'BLOCK_PRIORITY_MOVES'
	);
	if (onHitEffects.length) {
		hooks.onDamagingHit = function (this: any, damage: number, target: any, source: any, move: any) {
			for (const effect of onHitEffects) {
				if (effect.trigger === 'ON_FAINT' && target.hp > 0) continue;
				const requireContact = effect.trigger === 'ON_CONTACT';
				if (matchesCondition(this, target, move, effect.condition, requireContact, target)) {
					executeSideEffect(this, target, source, effect, damage);
				}
			}
		};
	}

	const statusImmunities = effects.filter(e => e.action === 'IMMUNE_TO_STATUS' && e.effectStatus);
	if (statusImmunities.length) {
		hooks.onSetStatus = function (this: any, status: any, target: any) {
			for (const effect of statusImmunities) {
				if (status?.id === toID(effect.effectStatus) &&
					matchesCondition(this, target, null, effect.condition)) {
					if (effect.consumeItem && typeof target.useItem === 'function') target.useItem();
					return false;
				}
			}
		};
	}

	const volatileImmunities = effects.filter(e => e.action === 'IMMUNE_TO_VOLATILE' && e.effectVolatile);
	if (volatileImmunities.length) {
		hooks.onTryAddVolatile = function (this: any, status: any, target: any) {
			for (const effect of volatileImmunities) {
				if (status?.id === toID(effect.effectVolatile) &&
					matchesCondition(this, target, null, effect.condition)) {
					if (effect.consumeItem && typeof target.useItem === 'function') target.useItem();
					return null;
				}
			}
		};
	}

	return hooks;
}

export interface DynamicPowerSpec {
	mode:
		'DOUBLE_IF_USER_STATUS' | 'DOUBLE_IF_TARGET_STATUS' | 'DOUBLE_IF_TARGET_POISONED' |
		'DOUBLE_IF_TARGET_BELOW_HALF_HP' | 'DOUBLE_IF_NO_ITEM' | 'BOOST_IF_TARGET_HAS_ITEM' |
		'BOOST_IF_SUPER_EFFECTIVE' | 'SCALE_BY_USER_HP' | 'SCALE_BY_TARGET_HP' |
		'SCALE_BY_TARGET_WEIGHT' | 'SCALE_BY_WEIGHT_RATIO' | 'SCALE_BY_USER_BOOSTS';
	multiplier?: number;
}

export interface MoveMechanicsSpec {
	dynamicPower?: DynamicPowerSpec;
	dynamicDamage?:
		'HALF_TARGET_HP' | 'MATCH_USER_HP' | 'USER_HP_SACRIFICE' |
		'COUNTER_PHYSICAL' | 'COUNTER_SPECIAL' | 'COUNTER_ANY';
	removesItem?: boolean;
	breaksScreens?: boolean;
	clearsHazards?: boolean;
	clearsTerrain?: boolean;
	resetsBoosts?: boolean;
	swapsItems?: boolean;
	splitsHp?: boolean;
	curesTeamStatus?: boolean;
	swapsSideConditions?: boolean;
}

const HAZARD_IDS = ['spikes', 'toxicspikes', 'stealthrock', 'stickyweb'];
const SCREEN_IDS = ['reflect', 'lightscreen', 'auroraveil'];

export function compileMoveMechanics(spec: MoveMechanicsSpec): Record<string, any> {
	const hooks: Record<string, any> = {};

	if (spec.dynamicPower) {
		const { mode, multiplier } = spec.dynamicPower;
		hooks.basePowerCallback = function (this: any, pokemon: any, target: any, move: any) {
			const bp: number = move.basePower || 0;
			switch (mode) {
			case 'DOUBLE_IF_USER_STATUS': {
				const mult = multiplier ?? 2;
				return pokemon.status && pokemon.status !== 'slp' ? Math.floor(bp * mult) : bp;
			}
			case 'DOUBLE_IF_TARGET_STATUS': {
				const mult = multiplier ?? 2;
				return target?.status ? Math.floor(bp * mult) : bp;
			}
			case 'DOUBLE_IF_TARGET_POISONED': {
				const mult = multiplier ?? 2;
				return (target?.status === 'psn' || target?.status === 'tox') ? Math.floor(bp * mult) : bp;
			}
			case 'DOUBLE_IF_TARGET_BELOW_HALF_HP': {
				const mult = multiplier ?? 2;
				return target && target.hp * 2 <= target.maxhp ? Math.floor(bp * mult) : bp;
			}
			case 'DOUBLE_IF_NO_ITEM': {
				const mult = multiplier ?? 2;
				return !pokemon.item ? Math.floor(bp * mult) : bp;
			}
			case 'BOOST_IF_TARGET_HAS_ITEM': {
				const mult = multiplier ?? 1.5;
				const item = target?.getItem?.();
				return item?.id && this.singleEvent('TakeItem', item, target.itemState, target, target, move, item) !== false ?
					Math.floor(bp * mult) :
					bp;
			}
			case 'BOOST_IF_SUPER_EFFECTIVE': {
				const mult = multiplier ?? (5461 / 4096);
				return target && this.dex.getEffectiveness(move.type, target) > 0 ? Math.floor(bp * mult) : bp;
			}
			case 'SCALE_BY_USER_HP':
				return Math.max(1, Math.floor((bp * pokemon.hp) / pokemon.maxhp));
			case 'SCALE_BY_TARGET_HP':
				return target ? Math.max(1, Math.floor((bp * target.hp) / target.maxhp)) : bp;
			case 'SCALE_BY_TARGET_WEIGHT': {
				const w = target?.getWeight?.() ?? 0;
				if (w >= 2000) return 120;
				if (w >= 1000) return 100;
				if (w >= 500) return 80;
				if (w >= 250) return 60;
				if (w >= 100) return 40;
				return 20;
			}
			case 'SCALE_BY_WEIGHT_RATIO': {
				const ratio = (pokemon.getWeight?.() ?? 1) / Math.max(1, target?.getWeight?.() ?? 1);
				if (ratio >= 5) return 120;
				if (ratio >= 4) return 100;
				if (ratio >= 3) return 80;
				if (ratio >= 2) return 60;
				return 40;
			}
			case 'SCALE_BY_USER_BOOSTS': {
				let totalBoosts = 0;
				for (const val of Object.values(pokemon.boosts || {})) {
					if (typeof val === 'number' && val > 0) totalBoosts += val;
				}
				return bp + 20 * totalBoosts;
			}
			default:
				return bp;
			}
		};
	}

	if (spec.dynamicDamage) {
		const mode = spec.dynamicDamage;
		hooks.damageCallback = function (this: any, pokemon: any, target: any) {
			switch (mode) {
			case 'HALF_TARGET_HP':
				return this.clampIntRange(Math.floor(target.hp / 2), 1);
			case 'MATCH_USER_HP':
				return target.hp > pokemon.hp ? target.hp - pokemon.hp : false;
			case 'USER_HP_SACRIFICE': {
				const dmg = pokemon.hp;
				pokemon.faint();
				return dmg;
			}
			case 'COUNTER_PHYSICAL': {
				const last = pokemon.hurtThisTurn;
				return last > 0 && pokemon.lastDamageCategory === 'Physical' ? last * 2 : false;
			}
			case 'COUNTER_SPECIAL': {
				const last = pokemon.hurtThisTurn;
				return last > 0 && pokemon.lastDamageCategory === 'Special' ? last * 2 : false;
			}
			case 'COUNTER_ANY': {
				const last = pokemon.hurtThisTurn;
				return last > 0 ? Math.max(1, Math.floor(last * 1.5)) : false;
			}
			default:
				return false;
			}
		};
	}

	if (spec.breaksScreens) {
		hooks.onTryHit = function (this: any, pokemon: any) {
			for (const screen of SCREEN_IDS) {
				pokemon.side.removeSideCondition(screen);
			}
		};
	}

	if (spec.removesItem || spec.clearsHazards || spec.clearsTerrain || spec.resetsBoosts ||
		spec.swapsItems || spec.splitsHp || spec.curesTeamStatus || spec.swapsSideConditions) {
		hooks.onAfterHit = function (this: any, target: any, source: any, move: any) {
			if (spec.removesItem && source.hp && target?.hp) {
				const item = target.takeItem(source);
				if (item) {
					this.add('-enditem', target, item.name, '[from] move: ' + move.name, '[of] ' + source);
				}
			}
			if (spec.swapsItems && source.hp && target?.hp) {
				const myItem = source.takeItem();
				const foeItem = target.takeItem();
				if (foeItem) source.setItem(foeItem);
				if (myItem) target.setItem(myItem);
			}
			if (spec.splitsHp && source.hp && target?.hp) {
				const avg = Math.max(1, Math.floor((source.hp + target.hp) / 2));
				source.sethp(avg);
				target.sethp(avg);
				this.add('-sethp', target, target.getHealth, '[from] move: ' + move.name, '[silent]');
				this.add('-sethp', source, source.getHealth, '[from] move: ' + move.name);
			}
			if (spec.curesTeamStatus) {
				for (const ally of source.side.pokemon) {
					if (ally.status) ally.cureStatus();
				}
			}
			if (spec.swapsSideConditions && target?.side) {
				const tmp = source.side.sideConditions;
				source.side.sideConditions = target.side.sideConditions;
				target.side.sideConditions = tmp;
			}
			if (spec.clearsHazards) {
				for (const hazard of HAZARD_IDS) {
					source.side.removeSideCondition(hazard);
					if (move.category === 'Status' && target?.side) {
						target.side.removeSideCondition(hazard);
					}
				}
			}
			if (spec.clearsTerrain && this.field.terrain) {
				this.field.clearTerrain();
			}
			if (spec.resetsBoosts) {
				if (move.target === 'all') {
					this.clearAllBoosts();
				} else if (target) {
					target.clearBoosts();
				}
			}
		};
	}

	return hooks;
}
